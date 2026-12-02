import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Camera, ShieldCheck, Sparkles, Upload } from 'lucide-react';
import type { CameraPermissionState } from '../../hooks/useCamera';
import { DEMO_POSES } from '../../templates/poses';
import { Modal } from '../ui/Modal';
import { RetroWindow } from '../ui/RetroWindow';
import { Countdown } from './Countdown';

interface CameraPreviewProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  permission: CameraPermissionState;
  errorMessage: string | null;
  mirrored: boolean;
  flashEnabled: boolean;
  countdown: number | null;
  flashOverlay: boolean;
  activeSlotIndex: number;
  shotCount: number;
  filledCount: number;
  onRequestCamera: () => void;
  onFocusUpload: () => void;
  showPosesModal: boolean;
  setShowPosesModal: (open: boolean) => void;
}

export const CameraPreview: React.FC<CameraPreviewProps> = ({
  videoRef,
  permission,
  errorMessage,
  mirrored,
  flashEnabled,
  countdown,
  flashOverlay,
  activeSlotIndex,
  shotCount,
  filledCount,
  onRequestCamera,
  onFocusUpload,
  showPosesModal,
  setShowPosesModal,
}) => {
  const [timestamp, setTimestamp] = useState(() =>
    new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    })
  );

  useEffect(() => {
    const id = window.setInterval(() => {
      setTimestamp(
        new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <>
      <RetroWindow
        title="MOONLIGHTBAE // Live Camera"
        titleBarColor="pink"
        statusBarText={`CAMERA: ${permission.toUpperCase()} • ACTIVE SLOT: 0${activeSlotIndex + 1}/0${shotCount}`}
        statusRightText={`CAPTURED: ${filledCount}/${shotCount}`}
        bodyClassName="p-2.5 sm:p-3"
      >
        {/* Top Digicam Telemetry Bar */}
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-1.5 border-2 border-ink bg-babypink px-2.5 py-1.5 font-vt text-sm text-ink sm:gap-2 sm:px-3 sm:text-base">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full border border-ink ${
                permission === 'granted'
                  ? 'animate-blink-rec bg-cherry'
                  : 'bg-ink/30'
              }`}
            />
            <span className="font-bold">
              {permission === 'granted' ? 'REC ● LIVE' : 'STANDBY'}
            </span>
            <span className="border-l border-ink/40 pl-1.5 text-digitalblue sm:pl-2">
              {timestamp}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="border border-ink bg-cloud px-1.5 text-xs sm:text-sm">
              FLASH: {flashEnabled ? 'ON' : 'OFF'}
            </span>
            <span className="border border-ink bg-cloud px-1.5 text-xs sm:text-sm">
              MIRROR: {mirrored ? 'ON' : 'OFF'}
            </span>
            <button
              type="button"
              onClick={() => setShowPosesModal(true)}
              className="retro-btn retro-btn-yellow inline-flex items-center gap-1 px-2 py-0.5 text-[10px] uppercase sm:px-2.5"
            >
              <Sparkles className="h-3 w-3" />
              <span>Demo Poses</span>
            </button>
          </div>
        </div>

        {/* Retro Camera Viewport */}
        <div
          className={`relative w-full overflow-hidden border-2 border-ink ${
            permission === 'granted' ? 'aspect-[4/3] bg-ink' : 'min-h-[250px] bg-babypink'
          }`}
        >
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className={`h-full w-full object-cover transition-transform duration-200 ${
              mirrored ? '-scale-x-100' : ''
            } ${permission === 'granted' ? 'block' : 'hidden'}`}
          />

          {/* Digicam Viewfinder Overlay */}
          {permission === 'granted' && (
            <div className="pointer-events-none absolute inset-3">
              <div className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-butter" />
              <div className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-butter" />
              <div className="absolute bottom-0 left-0 h-5 w-5 border-b-2 border-l-2 border-butter" />
              <div className="absolute bottom-0 right-0 h-5 w-5 border-b-2 border-r-2 border-butter" />

              <div className="absolute left-2 top-2 border border-ink bg-cloud/90 px-2 py-0.5 font-vt text-sm font-bold text-ink">
                FRAME 0{activeSlotIndex + 1} / 0{shotCount}
              </div>

              <div className="absolute bottom-2 right-2 border border-ink bg-ink/85 px-2 py-0.5 font-vt text-sm text-butter">
                {timestamp}
              </div>
            </div>
          )}

          {/* Countdown Overlay */}
          <Countdown value={countdown} />

          {/* Shutter / Screen Flash */}
          <AnimatePresence>
            {flashOverlay && (
              <motion.div
                initial={{ opacity: 0.95 }}
                animate={{ opacity: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="pointer-events-none absolute inset-0 z-30 bg-cloud"
              />
            )}
          </AnimatePresence>

          {/* Permission / Fallback Screen */}
          {permission !== 'granted' && (
            <div className="flex min-h-[250px] flex-col items-center justify-center bg-babypink p-4 text-center text-ink sm:p-6">
              <div className="flex h-14 w-14 items-center justify-center border-2 border-ink bg-butter shadow-hard-sm">
                {permission === 'denied' || permission === 'unavailable' ? (
                  <AlertTriangle className="h-7 w-7 text-cherry" />
                ) : (
                  <Camera className="h-7 w-7 text-ink" />
                )}
              </div>

              <h3 className="mt-3 font-pixelify text-xl font-bold text-ink">
                {permission === 'requesting'
                  ? 'CONNECTING WEBCAM...'
                  : permission === 'denied' || permission === 'unavailable'
                    ? 'CAMERA ACCESS UNAVAILABLE'
                    : 'START WEBCAM OR UPLOAD PHOTOS'}
              </h3>

              <p className="mt-1.5 max-w-md text-xs leading-relaxed text-ink/85">
                {errorMessage ||
                  'Moonlightbae processes solo frames locally in your browser. Click Start Camera to shoot live, or upload JPG/PNG/WEBP files on the right.'}
              </p>

              <div className="mt-3 inline-flex items-center gap-1.5 border border-ink bg-cloud px-3 py-1 font-mono text-[10px] font-bold text-digitalblue">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>LOCAL CANVAS ONLY • ZERO SERVER UPLOAD</span>
              </div>

              <div className="mt-4 flex w-full max-w-xs flex-col gap-2 sm:max-w-none sm:flex-row sm:flex-wrap sm:justify-center sm:gap-2.5">
                <button
                  type="button"
                  onClick={onRequestCamera}
                  disabled={permission === 'requesting'}
                  className="retro-btn retro-btn-primary w-full px-5 py-2.5 text-xs uppercase sm:w-auto sm:py-2"
                >
                  {permission === 'requesting' ? 'Requesting...' : 'Start Camera'}
                </button>
                <button
                  type="button"
                  onClick={onFocusUpload}
                  className="retro-btn retro-btn-blue inline-flex w-full items-center justify-center gap-1.5 px-4 py-2.5 text-xs uppercase sm:w-auto sm:py-2"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload Instead</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </RetroWindow>

      {/* Demo Poses Guide Modal */}
      <Modal
        open={showPosesModal}
        onClose={() => setShowPosesModal(false)}
        title="Demo Poses // Inspiration Guide"
        subtitle="Pose inspiration for your 3-shot or 4-shot photo strip"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          {DEMO_POSES.map((pose) => (
            <div key={pose.id} className="retro-window-sm bg-babypink p-3.5">
              <div className="flex items-center justify-between">
                <span className="border border-ink bg-butter px-2 py-0.5 font-vt text-sm font-bold text-ink">
                  {pose.vibe}
                </span>
                <span className="text-2xl" aria-hidden="true">
                  {pose.handCue}
                </span>
              </div>
              <h4 className="mt-2 font-pixelify text-base font-bold text-ink">
                {pose.title}
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-ink/85">{pose.tip}</p>
            </div>
          ))}
        </div>
      </Modal>
    </>
  );
};
