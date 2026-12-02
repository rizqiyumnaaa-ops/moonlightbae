import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Camera, Check, Palette, Save } from 'lucide-react';
import { DEFAULT_CROP, useSessionStore } from '../../contexts/useSessionStore';
import { useToast } from '../../contexts/useToast';
import { useCamera } from '../../hooks/useCamera';
import { usePhotoCapture } from '../../hooks/usePhotoCapture';
import { usePhotoboothSession } from '../../hooks/usePhotoboothSession';
import type { StudioStep } from '../../types/photobooth';
import { CameraControls } from '../camera/CameraControls';
import { CameraPreview } from '../camera/CameraPreview';
import { CropEditor } from '../camera/CropEditor';
import { PhotoSlot } from '../camera/PhotoSlot';
import { PhotoUploader } from '../camera/PhotoUploader';
import { PhotoEditor } from '../editor/PhotoEditor';
import { ExportPanel } from '../export/ExportPanel';
import { RetroProgressBar } from '../ui/RetroProgressBar';
import { RetroWindow } from '../ui/RetroWindow';

const STEPS: Array<{
  step: StudioStep;
  code: string;
  title: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { step: 1, code: '01', title: 'PHOTOS', label: '01. Photos', icon: Camera },
  { step: 2, code: '02', title: 'STYLE STRIP', label: '02. Style Strip', icon: Palette },
  { step: 3, code: '03', title: 'SAVE CREATION', label: '03. Save Creation', icon: Save },
];

export const PhotoboothStudio: React.FC = () => {
  const { showToast } = useToast();
  const uploaderRef = useRef<HTMLDivElement | null>(null);

  const {
    currentStep,
    shotCount,
    photos,
    activeSlotIndex,
    soundEnabled,
    filledCount,
    hasAnyPhoto,
    setStep,
    setShotCount,
    setActiveSlotIndex,
    setSoundEnabled,
    clearAllPhotos,
    resetSession,
  } = usePhotoboothSession();

  const mirrored = useSessionStore((s) => s.mirrored);
  const selectedCameraId = useSessionStore((s) => s.selectedCameraId);
  const setMirrored = useSessionStore((s) => s.setMirrored);
  const setPhotoAtSlot = useSessionStore((s) => s.setPhotoAtSlot);
  const updatePhotoCrop = useSessionStore((s) => s.updatePhotoCrop);
  const removePhotoAtSlot = useSessionStore((s) => s.removePhotoAtSlot);

  const {
    videoRef,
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
  } = useCamera();

  const {
    countdown,
    isCapturing,
    isAutoSequence,
    flashOverlay,
    captureSingle,
    captureAutoSequence,
    cancelCapture,
  } = usePhotoCapture(videoRef);

  const [showPosesModal, setShowPosesModal] = useState(false);
  const [cropSlotIndex, setCropSlotIndex] = useState<number | null>(null);

  const handleUploadAssign = (slotIdx: number, dataUrl: string) => {
    setPhotoAtSlot(slotIdx, {
      id: `upload-${Date.now()}-${slotIdx}`,
      slotIndex: slotIdx,
      dataUrl,
      source: 'upload',
      mirrored: false,
      createdAt: Date.now(),
      crop: { ...DEFAULT_CROP },
    });
  };

  const handleGoNext = () => {
    if (currentStep === 1) {
      if (!hasAnyPhoto) {
        showToast('Capture or upload at least 1 photo before styling your strip.', 'info');
        return;
      }
      setStep(2);
    } else if (currentStep === 2) {
      setStep(3);
    }
  };

  const handleGoBack = () => {
    if (currentStep === 2) setStep(1);
    else if (currentStep === 3) setStep(2);
  };

  const handleStartNew = () => {
    resetSession();
    showToast('Started a fresh Y2K Photo Studio session!', 'success');
  };

  const focusUploader = () => {
    uploaderRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-7">
      {/* Main Studio Window Navigation Bar */}
      <RetroWindow
        title="MOONLIGHTBAE // PHOTO STUDIO"
        titleBarColor="lavender"
        className="mb-4 sm:mb-5"
        bodyClassName="p-2.5 sm:p-3.5 space-y-2.5 sm:space-y-3"
      >
        <div className="flex flex-col gap-2.5 sm:gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Step Tabs */}
          <div className="grid grid-cols-3 gap-1.5 sm:flex sm:items-center sm:gap-2">
            {STEPS.map((item) => {
              const Icon = item.icon;
              const isCurrent = currentStep === item.step;
              const isCompleted = currentStep > item.step;
              const canJump = item.step === 1 || hasAnyPhoto;
              return (
                <button
                  key={item.step}
                  type="button"
                  disabled={!canJump}
                  onClick={() => canJump && setStep(item.step)}
                  className={`retro-btn flex min-w-0 items-center justify-center gap-1 px-1.5 py-2 text-[10px] uppercase sm:justify-start sm:gap-2 sm:px-3 sm:text-[11px] ${
                    isCurrent
                      ? 'bg-digitalblue text-cloud'
                      : isCompleted
                        ? 'bg-aquapixel text-ink'
                        : 'bg-cloud text-ink'
                  }`}
                >
                  <span className="shrink-0 border border-ink bg-butter px-1 font-vt text-xs font-bold leading-none text-ink sm:px-1.5 sm:text-sm">
                    {isCompleted ? <Check className="h-3.5 w-3.5" /> : item.code}
                  </span>
                  <Icon className="hidden h-3.5 w-3.5 sm:block" />
                  <span className="truncate sm:hidden">{item.title.split(' ')[0]}</span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Shot Counter + Back / Next */}
          <div className="flex flex-wrap items-center justify-between gap-2 sm:justify-end">
            <span className="border-2 border-ink bg-butter px-2 py-0.5 font-vt text-sm font-bold text-ink sm:px-2.5 sm:py-1 sm:text-base">
              PHOTOS: {filledCount}/{shotCount}
            </span>

            <div className="flex items-center gap-2">
              {currentStep > 1 && (
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="retro-btn retro-btn-white inline-flex items-center gap-1 px-3 py-1.5 text-[11px] uppercase sm:px-3.5 sm:text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back</span>
                </button>
              )}

              {currentStep < 3 && (
                <button
                  type="button"
                  onClick={handleGoNext}
                  className="retro-btn retro-btn-primary inline-flex items-center gap-1 px-3.5 py-1.5 text-[11px] uppercase sm:px-4 sm:text-xs"
                >
                  <span>Next</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        <RetroProgressBar
          progress={(currentStep / 3) * 100}
          label={`STAGE 0${currentStep}: ${STEPS[currentStep - 1].title}`}
        />
      </RetroWindow>

      {/* Active Step Workspace */}
      <motion.div
        key={currentStep}
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.18 }}
      >
        {currentStep === 1 && (
          <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-12">
            {/* Left: Main Camera Window + Controls Window */}
            <div className="min-w-0 space-y-4 lg:col-span-7">
              <CameraPreview
                videoRef={videoRef}
                permission={permission}
                errorMessage={errorMessage}
                mirrored={mirrored}
                flashEnabled={flashEnabled}
                countdown={countdown}
                flashOverlay={flashOverlay}
                activeSlotIndex={activeSlotIndex}
                shotCount={shotCount}
                filledCount={filledCount}
                onRequestCamera={() => startCamera()}
                onFocusUpload={focusUploader}
                showPosesModal={showPosesModal}
                setShowPosesModal={setShowPosesModal}
              />

              <CameraControls
                permission={permission}
                devices={devices}
                selectedCameraId={selectedCameraId}
                torchSupported={torchSupported}
                flashEnabled={flashEnabled}
                mirrored={mirrored}
                soundEnabled={soundEnabled}
                shotCount={shotCount}
                isCapturing={isCapturing}
                isAutoSequence={isAutoSequence}
                hasAnyPhoto={hasAnyPhoto}
                activeSlotHasPhoto={Boolean(photos[activeSlotIndex])}
                activeSlotIndex={activeSlotIndex}
                onStartCamera={() => startCamera()}
                onStopCamera={stopCamera}
                onSelectDevice={switchCamera}
                onFlipCamera={flipCamera}
                onToggleMirror={() => setMirrored(!mirrored)}
                onToggleFlash={() => setFlashEnabled(!flashEnabled)}
                onToggleSound={() => setSoundEnabled(!soundEnabled)}
                onChangeShotCount={setShotCount}
                onCaptureSingle={() => captureSingle(activeSlotIndex)}
                onCaptureAutoSequence={captureAutoSequence}
                onCancelCapture={cancelCapture}
                onRetakeActive={() => captureSingle(activeSlotIndex)}
                onClearAll={() => {
                  clearAllPhotos();
                  showToast('Cleared all photo slots.', 'info');
                }}
                onFocusUpload={focusUploader}
              />
            </div>

            {/* Right: Photo Slot Gallery Window + Upload Window */}
            <div className="min-w-0 space-y-4 lg:col-span-5">
              <RetroWindow
                title={`Photo Slots (${shotCount} Shots)`}
                titleBarColor="yellow"
                statusBarText="CLICK A MINI FRAME TO TARGET SLOT"
                bodyClassName="p-2.5 sm:p-3.5"
              >
                <div className="grid grid-cols-2 gap-2 sm:gap-3">
                  {Array.from({ length: shotCount }, (_, idx) => (
                    <PhotoSlot
                      key={idx}
                      index={idx}
                      photo={photos[idx] ?? null}
                      isActive={activeSlotIndex === idx}
                      canUseCamera={permission === 'granted' && !isCapturing}
                      onSelectSlot={() => setActiveSlotIndex(idx)}
                      onRetake={() => {
                        setActiveSlotIndex(idx);
                        captureSingle(idx);
                      }}
                      onReplace={(url) => handleUploadAssign(idx, url)}
                      onRemove={() => removePhotoAtSlot(idx)}
                      onOpenCrop={() => setCropSlotIndex(idx)}
                    />
                  ))}
                </div>
              </RetroWindow>

              <PhotoUploader
                uploaderRef={uploaderRef}
                targetSlotIndex={activeSlotIndex}
                shotCount={shotCount}
                onConfirmUpload={handleUploadAssign}
              />
            </div>
          </div>
        )}

        {currentStep === 2 && <PhotoEditor />}

        {currentStep === 3 && (
          <ExportPanel onStartNewSession={handleStartNew} />
        )}
      </motion.div>

      <CropEditor
        open={cropSlotIndex !== null && Boolean(photos[cropSlotIndex ?? 0])}
        photo={cropSlotIndex !== null ? photos[cropSlotIndex] ?? null : null}
        slotIndex={cropSlotIndex ?? 0}
        onClose={() => setCropSlotIndex(null)}
        onChangeCrop={(patch) => {
          if (cropSlotIndex !== null) updatePhotoCrop(cropSlotIndex, patch);
        }}
        onResetCrop={() => {
          if (cropSlotIndex !== null) updatePhotoCrop(cropSlotIndex, DEFAULT_CROP);
        }}
      />
    </div>
  );
};
