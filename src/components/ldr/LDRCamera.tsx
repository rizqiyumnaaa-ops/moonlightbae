import React from 'react';
import { Camera, FlipHorizontal2, Loader2, RefreshCw } from 'lucide-react';
import type { CameraPermissionState } from '../../hooks/useCamera';
import { Countdown } from '../camera/Countdown';
import { RetroWindow } from '../ui/RetroWindow';

interface LDRCameraProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  permission: CameraPermissionState;
  errorMessage: string | null;
  mirrored: boolean;
  countdown: number | null;
  uploadingShot: boolean;
  windowTitle: string;
  onEnableCamera: () => void;
  onToggleMirror: () => void;
  onFlipCamera: () => void;
}

export const LDRCamera: React.FC<LDRCameraProps> = ({
  videoRef,
  permission,
  errorMessage,
  mirrored,
  countdown,
  uploadingShot,
  windowTitle,
  onEnableCamera,
  onToggleMirror,
  onFlipCamera,
}) => {
  return (
    <RetroWindow
      title={windowTitle}
      titleBarColor="blue"
      statusBarText={`FEED: ${permission.toUpperCase()} • MIRROR: ${mirrored ? 'ON' : 'OFF'}`}
      bodyClassName="p-2.5 sm:p-3 space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-babypink px-2.5 py-1.5 sm:px-3">
        <div className="flex items-center gap-2 font-vt text-base text-ink">
          <span
            className={`h-2.5 w-2.5 rounded-full border border-ink ${
              permission === 'granted' ? 'animate-blink-rec bg-cherry' : 'bg-ink/30'
            }`}
          />
          <span className="font-bold">
            {permission === 'granted' ? 'CAM ONLINE' : 'CAM OFFLINE'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={onToggleMirror}
            className={`retro-btn inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] uppercase ${
              mirrored ? 'bg-butter' : 'bg-cloud'
            }`}
          >
            <FlipHorizontal2 className="h-3 w-3" />
            <span>{mirrored ? 'Mirrored' : 'Normal'}</span>
          </button>
          <button
            type="button"
            onClick={onFlipCamera}
            disabled={permission !== 'granted'}
            className="retro-btn retro-btn-white inline-flex items-center gap-1 px-2.5 py-0.5 text-[10px] uppercase"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Flip</span>
          </button>
        </div>
      </div>

      <div
        className={`relative w-full overflow-hidden border-2 border-ink ${
          permission === 'granted' ? 'aspect-[4/3] bg-ink' : 'min-h-[240px] bg-babypink'
        }`}
      >
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full object-cover ${mirrored ? '-scale-x-100' : ''} ${
            permission === 'granted' ? 'block' : 'hidden'
          }`}
        />

        <Countdown value={countdown} />

        {uploadingShot && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-ink/75 p-4 text-center text-cloud">
            <Loader2 className="h-8 w-8 animate-spin text-butter" />
            <p className="mt-2 font-mono text-xs font-bold uppercase">
              SYNCING SHOT TO LDR ROOM...
            </p>
          </div>
        )}

        {permission !== 'granted' && (
          <div className="flex min-h-[240px] flex-col items-center justify-center bg-babypink p-4 text-center text-ink sm:p-6">
            <div className="flex h-12 w-12 items-center justify-center border-2 border-ink bg-butter shadow-hard-sm">
              <Camera className="h-6 w-6 text-ink" />
            </div>
            <h4 className="mt-3 font-pixelify text-base font-bold sm:text-lg">
              ENABLE WEBCAM FOR LDR SYNC
            </h4>
            <p className="mt-1 max-w-sm text-xs leading-relaxed text-ink/85">
              {errorMessage ||
                'Both Host and Guest must enable their cameras so synced countdown shots merge into one strip.'}
            </p>
            <button
              type="button"
              onClick={onEnableCamera}
              className="retro-btn retro-btn-primary mt-4 px-5 py-2 text-xs uppercase"
            >
              Allow Camera
            </button>
          </div>
        )}
      </div>
    </RetroWindow>
  );
};
