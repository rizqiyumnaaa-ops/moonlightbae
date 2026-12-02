import React, { useRef, useState } from 'react';
import { Camera, Crop, Eye, Replace, RotateCcw, Trash2 } from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { useToast } from '../../contexts/useToast';
import type { CapturedPhoto } from '../../types/photobooth';
import { readFileAsDataUrl, validateImageFile } from '../../utils/fileValidation';
import { Modal } from '../ui/Modal';

interface PhotoSlotProps {
  index: number;
  photo: CapturedPhoto | null;
  isActive: boolean;
  canUseCamera: boolean;
  onSelectSlot: () => void;
  onRetake: () => void;
  onReplace: (dataUrl: string) => void;
  onRemove: () => void;
  onOpenCrop: () => void;
}

export const PhotoSlot: React.FC<PhotoSlotProps> = ({
  index,
  photo,
  isActive,
  canUseCamera,
  onSelectSlot,
  onRetake,
  onReplace,
  onRemove,
  onOpenCrop,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();
  const [previewOpen, setPreviewOpen] = useState(false);

  const handleReplaceFile = async (file: File | undefined) => {
    if (!file) return;
    const res = validateImageFile(file);
    if (!res.valid) {
      showToast(res.error || 'Invalid file.', 'error');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      onReplace(dataUrl);
      showToast(`Replaced Slot 0${index + 1}`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  return (
    <>
      <div
        onClick={onSelectSlot}
        className={`min-w-0 cursor-pointer border-2 border-ink p-1.5 transition sm:p-2 ${
          isActive
            ? 'bg-butter/75 shadow-hard'
            : 'bg-cloud hover:bg-babypink shadow-hard-sm'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={APP_CONFIG.acceptedExtensions}
          onChange={(e) => {
            handleReplaceFile(e.target.files?.[0]);
            e.target.value = '';
          }}
          className="hidden"
        />

        {/* Mini Frame Title */}
        <div className="mb-1.5 flex items-center justify-between border-b border-ink pb-1">
          <span className="border border-ink bg-cotton px-1.5 font-vt text-sm font-bold leading-none text-ink">
            #0{index + 1}
          </span>
          <span className="font-mono text-[10px] font-bold uppercase text-digitalblue">
            {photo ? (photo.source === 'camera' ? 'CAM' : 'FILE') : isActive ? 'TARGET' : 'EMPTY'}
          </span>
        </div>

        {/* Thumbnail */}
        <div className="relative aspect-[4/3] w-full overflow-hidden border-2 border-ink bg-babypink">
          {photo ? (
            <img
              src={photo.dataUrl}
              alt={`Slot ${index + 1}`}
              className="h-full w-full object-cover"
              style={{
                transform: `translate(${photo.crop.offsetX * 28}%, ${
                  photo.crop.offsetY * 28
                }%) scale(${photo.crop.zoom}) rotate(${photo.crop.rotation}deg)`,
              }}
            />
          ) : (
            <div className="flex h-full flex-col items-center justify-center text-ink/60">
              <Camera className="h-5 w-5" />
              <span className="mt-1 font-vt text-sm">READY</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div
          className="mt-2"
          onClick={(e) => e.stopPropagation()}
        >
          {photo ? (
            <div className="grid grid-cols-5 gap-1">
              <button
                type="button"
                onClick={() => setPreviewOpen(true)}
                title="Preview photo"
                className="flex items-center justify-center border border-ink bg-cloud py-1 text-ink hover:bg-skyblue"
              >
                <Eye className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onOpenCrop}
                title="Crop, zoom & position"
                className="flex items-center justify-center border border-ink bg-cloud py-1 text-ink hover:bg-butter"
              >
                <Crop className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRetake}
                disabled={!canUseCamera}
                title="Retake with camera"
                className="flex items-center justify-center border border-ink bg-cloud py-1 text-ink hover:bg-cotton disabled:opacity-40"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Replace photo"
                className="flex items-center justify-center border border-ink bg-cloud py-1 text-ink hover:bg-lavender"
              >
                <Replace className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onRemove}
                title="Remove photo"
                className="flex items-center justify-center border border-ink bg-cherry py-1 text-cloud hover:brightness-110"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="retro-btn retro-btn-white w-full py-1 text-[10px] uppercase"
            >
              + Upload 0{index + 1}
            </button>
          )}
        </div>
      </div>

      <Modal
        open={previewOpen && Boolean(photo)}
        onClose={() => setPreviewOpen(false)}
        title={`Photo #0${index + 1} Preview`}
        subtitle={photo?.source === 'camera' ? 'Webcam Capture' : 'Uploaded Image'}
      >
        {photo && (
          <div className="space-y-3">
            <div className="overflow-hidden border-2 border-ink bg-ink p-1">
              <img
                src={photo.dataUrl}
                alt={`Full preview slot ${index + 1}`}
                className="mx-auto max-h-[65vh] w-full object-contain"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setPreviewOpen(false);
                  onOpenCrop();
                }}
                className="retro-btn retro-btn-yellow px-4 py-2 text-xs uppercase"
              >
                Adjust Crop &amp; Zoom
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
