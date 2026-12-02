import { useCallback, useEffect, useRef, useState } from 'react';
import { useSessionStore } from '../contexts/useSessionStore';

export type CameraPermissionState = 'idle' | 'requesting' | 'granted' | 'denied' | 'unavailable';

export interface CameraDeviceInfo {
  deviceId: string;
  label: string;
}

export function useCamera() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mountedRef = useRef(true);
  const requestSeqRef = useRef(0);

  const selectedCameraId = useSessionStore((s) => s.selectedCameraId);
  const facingMode = useSessionStore((s) => s.facingMode);
  const flashEnabled = useSessionStore((s) => s.flashEnabled);
  const setSelectedCameraId = useSessionStore((s) => s.setSelectedCameraId);
  const toggleFacingMode = useSessionStore((s) => s.toggleFacingMode);
  const setFlashEnabled = useSessionStore((s) => s.setFlashEnabled);

  const [permission, setPermission] = useState<CameraPermissionState>('idle');
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [devices, setDevices] = useState<CameraDeviceInfo[]>([]);
  const [torchSupported, setTorchSupported] = useState(false);

  const releaseTracks = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    if (mountedRef.current) {
      setStream(null);
      setTorchSupported(false);
    }
  }, []);

  const stopCamera = useCallback(() => {
    requestSeqRef.current += 1;
    releaseTracks();
    if (mountedRef.current) {
      setPermission('idle');
      setErrorMessage(null);
    }
  }, [releaseTracks]);

  const refreshDevices = useCallback(async () => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    try {
      const all = await navigator.mediaDevices.enumerateDevices();
      if (!mountedRef.current) return;
      const videoInputs = all
        .filter((d) => d.kind === 'videoinput')
        .map((d, idx) => ({
          deviceId: d.deviceId,
          label: d.label || `Camera ${idx + 1}`,
        }));
      setDevices(videoInputs);
    } catch {
      // Ignore enumerateDevices restrictions
    }
  }, []);

  const startCamera = useCallback(
    async (overrideDeviceId?: string, overrideFacing?: 'user' | 'environment') => {
      if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
        setPermission('unavailable');
        setErrorMessage(
          'Camera API is unavailable in this browser or requires a secure HTTPS connection.'
        );
        return false;
      }

      const seq = ++requestSeqRef.current;
      setPermission('requesting');
      setErrorMessage(null);
      releaseTracks();

      const targetDeviceId = overrideDeviceId ?? selectedCameraId;
      const targetFacing = overrideFacing ?? facingMode;

      const videoConstraints: MediaTrackConstraints = targetDeviceId
        ? {
            deviceId: { exact: targetDeviceId },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          }
        : {
            facingMode: { ideal: targetFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          };

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: videoConstraints,
          audio: false,
        });

        // Prevent leaked tracks if unmounted or superseded while awaiting permission
        if (!mountedRef.current || requestSeqRef.current !== seq) {
          stream.getTracks().forEach((track) => track.stop());
          return false;
        }

        streamRef.current = stream;
        setStream(stream);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => undefined);
        }

        const track = stream.getVideoTracks()[0];
        if (track) {
          const settings = track.getSettings();
          if (settings.deviceId && !targetDeviceId) {
            setSelectedCameraId(settings.deviceId);
          }
          const capabilities =
            typeof track.getCapabilities === 'function'
              ? (track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean })
              : null;
          setTorchSupported(Boolean(capabilities?.torch));
        }

        setPermission('granted');
        await refreshDevices();
        return true;
      } catch (err) {
        if (!mountedRef.current || requestSeqRef.current !== seq) {
          return false;
        }
        const error = err as DOMException;
        if (error?.name === 'NotAllowedError' || error?.name === 'PermissionDeniedError') {
          setPermission('denied');
          setErrorMessage(
            'Camera permission was denied. Allow camera access in your browser bar or upload photos instead.'
          );
        } else if (error?.name === 'NotFoundError' || error?.name === 'DevicesNotFoundError') {
          setPermission('unavailable');
          setErrorMessage(
            'No camera device detected. You can still upload photos from your device!'
          );
        } else {
          setPermission('denied');
          setErrorMessage(
            error?.message || 'Unable to access camera. Try refreshing or uploading photos.'
          );
        }
        return false;
      }
    },
    [facingMode, refreshDevices, releaseTracks, selectedCameraId, setSelectedCameraId]
  );

  // Sync hardware torch when flashEnabled changes
  useEffect(() => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track || !torchSupported) return;
    track
      .applyConstraints({
        advanced: [{ torch: flashEnabled } as MediaTrackConstraintSet],
      })
      .catch(() => undefined);
  }, [flashEnabled, torchSupported]);

  const switchCamera = useCallback(
    async (deviceId: string) => {
      setSelectedCameraId(deviceId);
      await startCamera(deviceId);
    },
    [setSelectedCameraId, startCamera]
  );

  const flipCamera = useCallback(async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    toggleFacingMode();
    if (devices.length > 1 && selectedCameraId) {
      const currIdx = devices.findIndex((d) => d.deviceId === selectedCameraId);
      const nextDevice = devices[(currIdx + 1) % devices.length];
      if (nextDevice) {
        setSelectedCameraId(nextDevice.deviceId);
        await startCamera(nextDevice.deviceId, nextFacing);
        return;
      }
    }
    await startCamera('', nextFacing);
  }, [devices, facingMode, selectedCameraId, setSelectedCameraId, startCamera, toggleFacingMode]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestSeqRef.current += 1;
      releaseTracks();
    };
  }, [releaseTracks]);

  return {
    videoRef,
    stream,
    permission,
    errorMessage,
    devices,
    torchSupported,
    flashEnabled,
    setFlashEnabled,
    startCamera,
    stopCamera,
    switchCamera,
    flipCamera,
  };
}
