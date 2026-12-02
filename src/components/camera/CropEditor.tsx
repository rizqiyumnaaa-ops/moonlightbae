import React, { useRef } from 'react';
import { RotateCw, ZoomIn } from 'lucide-react';
import type { CapturedPhoto, CropSettings } from '../../types/photobooth';
import { Modal } from '../ui/Modal';

interface CropEditorProps {
  open: boolean;
  photo: CapturedPhoto | null;
  slotIndex: number;
  onClose: () => void;
  onChangeCrop: (patch: Partial<CropSettings>) => void;
  onResetCrop: () => void;
}

export const CropEditor: React.FC<CropEditorProps> = ({
  open,
  photo,
  slotIndex,
  onClose,
  onChangeCrop,
  onResetCrop,
}) => {
  const dragStartRef = useRef<{
    clientX: number;
    clientY: number;
    offsetX: number;
    offsetY: number;
  } | null>(null);

  if (!photo) return null;

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStartRef.current = {
      clientX: e.clientX,
      clientY: e.clientY,
      offsetX: photo.crop.offsetX,
      offsetY: photo.crop.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStartRef.current) return;
    const dx = (e.clientX - dragStartRef.current.clientX) / 140;
    const dy = (e.clientY - dragStartRef.current.clientY) / 140;
    onChangeCrop({
      offsetX: Math.max(-1, Math.min(1, dragStartRef.current.offsetX + dx)),
      offsetY: Math.max(-1, Math.min(1, dragStartRef.current.offsetY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragStartRef.current = null;
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Crop & Position // Slot 0${slotIndex + 1}`}
      subtitle="Drag the photo inside the frame or use the sliders"
    >
      <div className="space-y-4">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative mx-auto aspect-[4/3] w-full max-w-md cursor-grab touch-none overflow-hidden border-2 border-ink bg-ink active:cursor-grabbing"
        >
          <img
            src={photo.dataUrl}
            alt={`Crop slot ${slotIndex + 1}`}
            draggable={false}
            className="h-full w-full select-none object-cover"
            style={{
              transform: `translate(${photo.crop.offsetX * 28}%, ${
                photo.crop.offsetY * 28
              }%) scale(${photo.crop.zoom}) rotate(${photo.crop.rotation}deg)`,
            }}
          />
          <div className="pointer-events-none absolute inset-0 border border-butter/60">
            <div className="absolute left-1/3 top-0 bottom-0 w-px bg-butter/40" />
            <div className="absolute left-2/3 top-0 bottom-0 w-px bg-butter/40" />
            <div className="absolute top-1/3 left-0 right-0 h-px bg-butter/40" />
            <div className="absolute top-2/3 left-0 right-0 h-px bg-butter/40" />
          </div>
        </div>

        <div className="space-y-3 border-2 border-ink bg-babypink p-3.5">
          <label className="block">
            <div className="mb-1 flex items-center justify-between font-mono text-xs font-bold text-ink">
              <span className="flex items-center gap-1.5">
                <ZoomIn className="h-3.5 w-3.5" /> ZOOM
              </span>
              <span className="font-vt text-base">{photo.crop.zoom.toFixed(2)}×</span>
            </div>
            <input
              type="range"
              min={1}
              max={3}
              step={0.05}
              value={photo.crop.zoom}
              onChange={(e) => onChangeCrop({ zoom: Number(e.target.value) })}
              className="w-full accent-digitalblue"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block">
              <div className="mb-1 flex justify-between font-mono text-xs font-bold text-ink">
                <span>PAN X</span>
                <span>{Math.round(photo.crop.offsetX * 100)}%</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={photo.crop.offsetX}
                onChange={(e) => onChangeCrop({ offsetX: Number(e.target.value) })}
                className="w-full accent-digitalblue"
              />
            </label>

            <label className="block">
              <div className="mb-1 flex justify-between font-mono text-xs font-bold text-ink">
                <span>PAN Y</span>
                <span>{Math.round(photo.crop.offsetY * 100)}%</span>
              </div>
              <input
                type="range"
                min={-1}
                max={1}
                step={0.05}
                value={photo.crop.offsetY}
                onChange={(e) => onChangeCrop({ offsetY: Number(e.target.value) })}
                className="w-full accent-digitalblue"
              />
            </label>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onChangeCrop({ rotation: (photo.crop.rotation + 90) % 360 })
              }
              className="retro-btn retro-btn-blue inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs uppercase"
            >
              <RotateCw className="h-3.5 w-3.5" />
              <span>Rotate 90°</span>
            </button>
            <button
              type="button"
              onClick={onResetCrop}
              className="retro-btn retro-btn-white px-3.5 py-1.5 text-xs uppercase"
            >
              Reset
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="retro-btn retro-btn-primary px-5 py-1.5 text-xs uppercase"
          >
            Done
          </button>
        </div>
      </div>
    </Modal>
  );
};
