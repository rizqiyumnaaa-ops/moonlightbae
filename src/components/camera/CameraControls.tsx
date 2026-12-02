import React from 'react';
import {
  Camera,
  FlipHorizontal2,
  Power,
  RefreshCw,
  RotateCcw,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Zap,
  ZapOff,
} from 'lucide-react';
import type { CameraDeviceInfo, CameraPermissionState } from '../../hooks/useCamera';
import type { ShotCount } from '../../types/photobooth';
import { RetroWindow } from '../ui/RetroWindow';

interface CameraControlsProps {
  permission: CameraPermissionState;
  devices: CameraDeviceInfo[];
  selectedCameraId: string;
  torchSupported: boolean;
  flashEnabled: boolean;
  mirrored: boolean;
  soundEnabled: boolean;
  shotCount: ShotCount;
  isCapturing: boolean;
  isAutoSequence: boolean;
  hasAnyPhoto: boolean;
  activeSlotHasPhoto: boolean;
  activeSlotIndex: number;
  onStartCamera: () => void;
  onStopCamera: () => void;
  onSelectDevice: (id: string) => void;
  onFlipCamera: () => void;
  onToggleMirror: () => void;
  onToggleFlash: () => void;
  onToggleSound: () => void;
  onChangeShotCount: (count: ShotCount) => void;
  onCaptureSingle: () => void;
  onCaptureAutoSequence: () => void;
  onCancelCapture: () => void;
  onRetakeActive: () => void;
  onClearAll: () => void;
  onFocusUpload: () => void;
}

export const CameraControls: React.FC<CameraControlsProps> = ({
  permission,
  devices,
  selectedCameraId,
  torchSupported,
  flashEnabled,
  mirrored,
  soundEnabled,
  shotCount,
  isCapturing,
  isAutoSequence,
  hasAnyPhoto,
  activeSlotHasPhoto,
  activeSlotIndex,
  onStartCamera,
  onStopCamera,
  onSelectDevice,
  onFlipCamera,
  onToggleMirror,
  onToggleFlash,
  onToggleSound,
  onChangeShotCount,
  onCaptureSingle,
  onCaptureAutoSequence,
  onCancelCapture,
  onRetakeActive,
  onClearAll,
  onFocusUpload,
}) => {
  const canShoot = permission === 'granted';

  return (
    <RetroWindow
      title="Camera Controls"
      titleBarColor="blue"
      bodyClassName="p-3.5 space-y-3.5"
    >
      {/* Top Row: Shot Count + Power + Hardware Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex items-center gap-1 border-2 border-ink bg-babypink p-1">
          {([3, 4] as ShotCount[]).map((count) => (
            <button
              key={count}
              type="button"
              disabled={isCapturing}
              onClick={() => onChangeShotCount(count)}
              className={`px-3 py-1 font-mono text-xs font-bold transition ${
                shotCount === count
                  ? 'border border-ink bg-digitalblue text-cloud'
                  : 'text-ink hover:bg-cotton'
              }`}
            >
              {count} SHOTS
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {canShoot ? (
            <button
              type="button"
              onClick={onStopCamera}
              disabled={isCapturing}
              className="retro-btn retro-btn-red inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] uppercase"
              title="Stop active camera stream"
            >
              <Power className="h-3.5 w-3.5" />
              <span>Stop Cam</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onStartCamera}
              className="retro-btn retro-btn-blue inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] uppercase"
              title="Start webcam"
            >
              <Camera className="h-3.5 w-3.5" />
              <span>Start Cam</span>
            </button>
          )}

          <button
            type="button"
            onClick={onToggleMirror}
            className={`retro-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] uppercase ${
              mirrored ? 'bg-butter' : 'bg-cloud'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" />
            <span>Mirror</span>
          </button>

          <button
            type="button"
            onClick={onToggleFlash}
            className={`retro-btn inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] uppercase ${
              flashEnabled ? 'bg-butter' : 'bg-cloud'
            }`}
          >
            {flashEnabled ? (
              <Zap className="h-3.5 w-3.5" />
            ) : (
              <ZapOff className="h-3.5 w-3.5" />
            )}
            <span>{torchSupported ? 'Flash' : 'Screen Flash'}</span>
          </button>

          <button
            type="button"
            onClick={onFlipCamera}
            disabled={!canShoot || isCapturing}
            className="retro-btn retro-btn-white inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] uppercase"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Flip</span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound' : 'Enable sound'}
            className={`retro-btn px-2.5 py-1.5 ${
              soundEnabled ? 'bg-aquapixel' : 'bg-cloud'
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-3.5 w-3.5" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-cherry" />
            )}
          </button>
        </div>
      </div>

      {/* Multi-camera device selector */}
      {devices.length > 1 && (
        <div className="flex items-center gap-2">
          <label
            htmlFor="camera-select"
            className="shrink-0 font-mono text-[11px] font-bold uppercase text-ink"
          >
            DEVICE:
          </label>
          <select
            id="camera-select"
            value={selectedCameraId}
            onChange={(e) => onSelectDevice(e.target.value)}
            disabled={isCapturing}
            className="retro-input w-full px-2.5 py-1 font-mono text-xs"
          >
            {devices.map((d) => (
              <option key={d.deviceId} value={d.deviceId}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Main Capture & Upload Toolbar */}
      <div className="flex flex-wrap items-center gap-2">
        {isCapturing ? (
          <button
            type="button"
            onClick={onCancelCapture}
            className="retro-btn retro-btn-red inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase"
          >
            <Square className="h-4 w-4 fill-current" />
            <span>{isAutoSequence ? 'Stop Auto Sequence' : 'Cancel 3s Timer'}</span>
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={onCaptureSingle}
              disabled={!canShoot}
              className="retro-btn retro-btn-primary inline-flex flex-1 items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase"
            >
              <Camera className="h-4 w-4" />
              <span>Capture Slot 0{activeSlotIndex + 1} (3s)</span>
            </button>

            <button
              type="button"
              onClick={onCaptureAutoSequence}
              disabled={!canShoot}
              className="retro-btn retro-btn-blue inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs uppercase"
            >
              <Sparkles className="h-4 w-4" />
              <span>Auto Shoot All</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onFocusUpload}
          className="retro-btn retro-btn-lavender inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs uppercase"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Upload</span>
        </button>

        {activeSlotHasPhoto && !isCapturing && (
          <button
            type="button"
            onClick={onRetakeActive}
            disabled={!canShoot}
            className="retro-btn retro-btn-yellow inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs uppercase"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Retake 0{activeSlotIndex + 1}</span>
          </button>
        )}

        {hasAnyPhoto && !isCapturing && (
          <button
            type="button"
            onClick={onClearAll}
            className="retro-btn retro-btn-red inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs uppercase"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Clear All</span>
          </button>
        )}
      </div>
    </RetroWindow>
  );
};
