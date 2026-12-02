import { useCallback, useEffect, useRef, useState } from 'react';
import { APP_CONFIG } from '../config/constants';
import { DEFAULT_CROP, useSessionStore } from '../contexts/useSessionStore';
import { createThumbnailDataUrl } from '../utils/imageProcessing';
import { playCountdownBeep, playShutterSound } from '../utils/soundEffects';

export function usePhotoCapture(videoRef: React.RefObject<HTMLVideoElement | null>) {
  const mirrored = useSessionStore((s) => s.mirrored);
  const flashEnabled = useSessionStore((s) => s.flashEnabled);
  const soundEnabled = useSessionStore((s) => s.soundEnabled);
  const shotCount = useSessionStore((s) => s.shotCount);
  const activeSlotIndex = useSessionStore((s) => s.activeSlotIndex);
  const setPhotoAtSlot = useSessionStore((s) => s.setPhotoAtSlot);

  const [countdown, setCountdown] = useState<number | null>(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const [isAutoSequence, setIsAutoSequence] = useState(false);
  const [flashOverlay, setFlashOverlay] = useState(false);

  const timerRef = useRef<number | null>(null);
  const cancelledRef = useRef(false);

  const cancelCapture = useCallback(() => {
    cancelledRef.current = true;
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setCountdown(null);
    setIsCapturing(false);
    setIsAutoSequence(false);
  }, []);

  const snapNow = useCallback(
    (targetSlot: number) => {
      const video = videoRef.current;
      if (!video || video.readyState < 2) {
        return null;
      }

      if (flashEnabled) {
        setFlashOverlay(true);
        window.setTimeout(() => setFlashOverlay(false), 260);
      } else {
        // Subtle shutter blink even without screen flash
        setFlashOverlay(true);
        window.setTimeout(() => setFlashOverlay(false), 140);
      }

      playShutterSound(soundEnabled);
      const dataUrl = createThumbnailDataUrl(video, mirrored);
      const photo = {
        id: `photo-${Date.now()}-${targetSlot}`,
        slotIndex: targetSlot,
        dataUrl,
        source: 'camera' as const,
        mirrored,
        createdAt: Date.now(),
        crop: { ...DEFAULT_CROP },
      };
      setPhotoAtSlot(targetSlot, photo);
      return photo;
    },
    [flashEnabled, mirrored, setPhotoAtSlot, soundEnabled, videoRef]
  );

  const runCountdownAndSnap = useCallback(
    (targetSlot: number): Promise<boolean> => {
      return new Promise((resolve) => {
        cancelledRef.current = false;
        setIsCapturing(true);
        let remaining = APP_CONFIG.countdownSeconds;

        const tick = () => {
          if (cancelledRef.current) {
            resolve(false);
            return;
          }
          if (remaining > 0) {
            setCountdown(remaining);
            playCountdownBeep(remaining, soundEnabled);
            remaining -= 1;
            timerRef.current = window.setTimeout(tick, 1000);
          } else {
            setCountdown(null);
            const captured = snapNow(targetSlot);
            setIsCapturing(false);
            resolve(Boolean(captured));
          }
        };

        tick();
      });
    },
    [snapNow, soundEnabled]
  );

  const captureSingle = useCallback(
    async (slotOverride?: number) => {
      if (isCapturing) return false;
      const target = slotOverride ?? activeSlotIndex;
      return runCountdownAndSnap(target);
    },
    [activeSlotIndex, isCapturing, runCountdownAndSnap]
  );

  const captureAutoSequence = useCallback(async () => {
    if (isCapturing) return;
    setIsAutoSequence(true);
    cancelledRef.current = false;

    const currentPhotos = useSessionStore.getState().photos;
    const startIdx = Math.max(
      0,
      currentPhotos.findIndex((p, idx) => idx < shotCount && !p)
    );

    for (let idx = startIdx; idx < shotCount; idx++) {
      if (cancelledRef.current) break;
      useSessionStore.getState().setActiveSlotIndex(idx);
      const ok = await runCountdownAndSnap(idx);
      if (!ok || cancelledRef.current) break;
      if (idx < shotCount - 1) {
        await new Promise((r) => {
          timerRef.current = window.setTimeout(r, 700);
        });
      }
    }
    setIsAutoSequence(false);
  }, [isCapturing, runCountdownAndSnap, shotCount]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  return {
    countdown,
    isCapturing,
    isAutoSequence,
    flashOverlay,
    captureSingle,
    captureAutoSequence,
    snapNow,
    cancelCapture,
  };
}
