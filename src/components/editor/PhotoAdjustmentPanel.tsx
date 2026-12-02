import React, { useState } from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import { DEFAULT_CROP, useSessionStore } from '../../contexts/useSessionStore';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';

export const PhotoAdjustmentPanel: React.FC = () => {
  const { adjustments, updateAdjustments, resetAdjustments, updatePhotoCrop } =
    usePhotoEditor();
  const shotCount = useSessionStore((s) => s.shotCount);
  const photos = useSessionStore((s) => s.photos);
  const [selectedSlot, setSelectedSlot] = useState(0);

  const activePhoto = photos[selectedSlot] ?? null;

  return (
    <div className="space-y-5">
      {/* Global Strip Color Adjustments */}
      <div className="space-y-3 border-2 border-ink bg-babypink p-3.5">
        <div className="flex items-center justify-between">
          <h4 className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-digitalblue">
            <Sliders className="h-3.5 w-3.5" />
            <span>Tone Adjustments</span>
          </h4>
          <button
            type="button"
            onClick={resetAdjustments}
            className="inline-flex items-center gap-1 border border-ink bg-cloud px-2 py-0.5 font-mono text-[10px] font-bold text-ink hover:bg-butter"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="space-y-2.5 font-mono text-xs font-bold text-ink">
          <label className="block">
            <div className="mb-1 flex justify-between">
              <span>BRIGHTNESS</span>
              <span className="font-vt text-base">{adjustments.brightness}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={130}
              value={adjustments.brightness}
              onChange={(e) =>
                updateAdjustments({ brightness: Number(e.target.value) })
              }
              className="w-full accent-digitalblue"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between">
              <span>CONTRAST</span>
              <span className="font-vt text-base">{adjustments.contrast}%</span>
            </div>
            <input
              type="range"
              min={70}
              max={130}
              value={adjustments.contrast}
              onChange={(e) =>
                updateAdjustments({ contrast: Number(e.target.value) })
              }
              className="w-full accent-digitalblue"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between">
              <span>SATURATION</span>
              <span className="font-vt text-base">{adjustments.saturation}%</span>
            </div>
            <input
              type="range"
              min={50}
              max={150}
              value={adjustments.saturation}
              onChange={(e) =>
                updateAdjustments({ saturation: Number(e.target.value) })
              }
              className="w-full accent-digitalblue"
            />
          </label>

          <label className="block">
            <div className="mb-1 flex justify-between">
              <span>WARMTH</span>
              <span className="font-vt text-base">
                {adjustments.warmth > 0 ? `+${adjustments.warmth}` : adjustments.warmth}
              </span>
            </div>
            <input
              type="range"
              min={-40}
              max={40}
              value={adjustments.warmth}
              onChange={(e) =>
                updateAdjustments({ warmth: Number(e.target.value) })
              }
              className="w-full accent-digitalblue"
            />
          </label>
        </div>
      </div>

      {/* Per-Slot Zoom, Crop & Position */}
      <div className="space-y-3 border-2 border-ink bg-cloud p-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-mono text-xs font-bold uppercase text-digitalblue">
            Slot Zoom &amp; Position
          </h4>
          <div className="flex gap-1">
            {Array.from({ length: shotCount }, (_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setSelectedSlot(i)}
                className={`border border-ink px-2 py-0.5 font-vt text-sm font-bold ${
                  selectedSlot === i ? 'bg-butter' : 'bg-babypink'
                }`}
              >
                #0{i + 1}
              </button>
            ))}
          </div>
        </div>

        {activePhoto ? (
          <div className="space-y-2.5 font-mono text-xs font-bold text-ink">
            <label className="block">
              <div className="mb-1 flex justify-between">
                <span>ZOOM</span>
                <span>{activePhoto.crop.zoom.toFixed(2)}×</span>
              </div>
              <input
                type="range"
                min={1}
                max={3}
                step={0.05}
                value={activePhoto.crop.zoom}
                onChange={(e) =>
                  updatePhotoCrop(selectedSlot, { zoom: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="block">
                <div className="mb-1 flex justify-between">
                  <span>POS X</span>
                  <span>{Math.round(activePhoto.crop.offsetX * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={activePhoto.crop.offsetX}
                  onChange={(e) =>
                    updatePhotoCrop(selectedSlot, {
                      offsetX: Number(e.target.value),
                    })
                  }
                  className="w-full accent-digitalblue"
                />
              </label>

              <label className="block">
                <div className="mb-1 flex justify-between">
                  <span>POS Y</span>
                  <span>{Math.round(activePhoto.crop.offsetY * 100)}%</span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={1}
                  step={0.05}
                  value={activePhoto.crop.offsetY}
                  onChange={(e) =>
                    updatePhotoCrop(selectedSlot, {
                      offsetY: Number(e.target.value),
                    })
                  }
                  className="w-full accent-digitalblue"
                />
              </label>
            </div>

            <div className="flex justify-between pt-1">
              <button
                type="button"
                onClick={() =>
                  updatePhotoCrop(selectedSlot, {
                    rotation: (activePhoto.crop.rotation + 90) % 360,
                  })
                }
                className="retro-btn retro-btn-blue px-3 py-1 text-[10px] uppercase"
              >
                Rotate 90° ({activePhoto.crop.rotation}°)
              </button>
              <button
                type="button"
                onClick={() => updatePhotoCrop(selectedSlot, DEFAULT_CROP)}
                className="retro-btn retro-btn-white px-3 py-1 text-[10px] uppercase"
              >
                Reset Slot
              </button>
            </div>
          </div>
        ) : (
          <p className="font-mono text-[11px] text-ink/70">
            Slot #0{selectedSlot + 1} is empty. Select a filled slot to adjust zoom &amp; crop.
          </p>
        )}
      </div>
    </div>
  );
};
