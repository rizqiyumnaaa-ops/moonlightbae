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
      bodyClassName="p-2.5 sm:p-3.5 space-y-3 sm:space-y-3.5"
    >
      {/* Top Row: Shot Count + Power + Hardware Toggles */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex w-full items-center gap-1 border-2 border-ink bg-babypink p-1 sm:w-auto">
          {([3, 4] as ShotCount[]).map((count) => (
            <button
              key={count}
              type="button"
              disabled={isCapturing}
              onClick={() => onChangeShotCount(count)}
              className={`flex-1 px-3 py-1 font-mono text-xs font-bold transition sm:flex-initial ${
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
      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:items-center">
        {isCapturing ? (
          <button
            type="button"
            onClick={onCancelCapture}
            className="retro-btn retro-btn-red col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase sm:flex-1"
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
              className="retro-btn retro-btn-primary col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase sm:flex-1"
            >
              <Camera className="h-4 w-4 shrink-0" />
              <span>Capture Slot 0{activeSlotIndex + 1} (3s)</span>
            </button>

            <button
              type="button"
              onClick={onCaptureAutoSequence}
              disabled={!canShoot}
              className="retro-btn retro-btn-blue inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] uppercase sm:px-4 sm:text-xs"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
              <span>Auto Shoot</span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={onFocusUpload}
          className="retro-btn retro-btn-lavender inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] uppercase sm:px-3.5 sm:text-xs"
        >
          <Upload className="h-3.5 w-3.5 shrink-0" />
          <span>Upload</span>
        </button>

        {activeSlotHasPhoto && !isCapturing && (
          <button
            type="button"
            onClick={onRetakeActive}
            disabled={!canShoot}
            className="retro-btn retro-btn-yellow inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] uppercase sm:px-3.5 sm:text-xs"
          >
            <RotateCcw className="h-3.5 w-3.5 shrink-0" />
            <span>Retake 0{activeSlotIndex + 1}</span>
          </button>
        )}

        {hasAnyPhoto && !isCapturing && (
          <button
            type="button"
            onClick={onClearAll}
            className="retro-btn retro-btn-red inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-[11px] uppercase sm:px-3.5 sm:text-xs"
          >
            <Trash2 className="h-3.5 w-3.5 shrink-0" />
            <span>Clear All</span>
          </button>
        )}
      </div>
    </RetroWindow>
  );
};
