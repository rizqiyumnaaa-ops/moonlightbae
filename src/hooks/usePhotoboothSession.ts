import { useMemo } from 'react';
import { useSessionStore } from '../contexts/useSessionStore';

export function usePhotoboothSession() {
  const sessionId = useSessionStore((s) => s.sessionId);
  const currentStep = useSessionStore((s) => s.currentStep);
  const shotCount = useSessionStore((s) => s.shotCount);
  const photos = useSessionStore((s) => s.photos);
  const activeSlotIndex = useSessionStore((s) => s.activeSlotIndex);
  const soundEnabled = useSessionStore((s) => s.soundEnabled);

  const setStep = useSessionStore((s) => s.setStep);
  const setShotCount = useSessionStore((s) => s.setShotCount);
  const setActiveSlotIndex = useSessionStore((s) => s.setActiveSlotIndex);
  const setSoundEnabled = useSessionStore((s) => s.setSoundEnabled);
  const clearAllPhotos = useSessionStore((s) => s.clearAllPhotos);
  const resetSession = useSessionStore((s) => s.resetSession);

  const filledCount = useMemo(
    () => photos.slice(0, shotCount).filter(Boolean).length,
    [photos, shotCount]
  );

  const isAllCaptured = filledCount === shotCount;
  const hasAnyPhoto = filledCount > 0;

  return {
    sessionId,
    currentStep,
    shotCount,
    photos,
    activeSlotIndex,
    soundEnabled,
    filledCount,
    isAllCaptured,
    hasAnyPhoto,
    setStep,
    setShotCount,
    setActiveSlotIndex,
    setSoundEnabled,
    clearAllPhotos,
    resetSession,
  };
}
