import React from 'react';
import { Trash2 } from 'lucide-react';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import { STICKERS } from '../../templates/stickers';
import { SideBuddyEditor } from './SideBuddyEditor';

export const StickerPanel: React.FC = () => {
  const { stickers, addSticker, updateSticker, removeSticker } = usePhotoEditor();

  return (
    <div className="space-y-5">
      {/* Sticker Icon Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="font-mono text-xs font-bold uppercase text-digitalblue">
            Sticker Library ({stickers.length} Active)
          </h4>
          <span className="font-vt text-sm text-ink">CLICK TO STAMP</span>
        </div>

        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {STICKERS.map((stk) => (
            <button
              key={stk.id}
              type="button"
              onClick={() => addSticker(stk.id)}
              className="flex min-w-0 flex-col items-center gap-1 border-2 border-ink bg-cloud p-2 transition hover:-translate-y-0.5 hover:bg-butter"
              title={`Add ${stk.name}`}
            >
              <img
                src={stk.previewPath}
                alt={stk.name}
                decoding="async"
                loading="lazy"
                className="h-10 w-10 object-contain"
              />
              <span className="w-full truncate text-center font-mono text-[9px] font-bold text-ink">
                {stk.name}
              </span>
            </button>
          ))}
        </div>

        {stickers.length > 0 && (
          <div className="space-y-2 pt-1">
            {stickers.map((item, idx) => {
              const def = STICKERS.find((s) => s.id === item.stickerId);
              return (
                <div
                  key={item.id}
                  className="border-2 border-ink bg-babypink p-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {def && (
                        <img
                          src={def.previewPath}
                          alt=""
                          className="h-6 w-6 object-contain"
                        />
                      )}
                      <span className="font-mono text-xs font-bold text-ink">
                        {def?.name} #{idx + 1}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeSticker(item.id)}
                      className="border border-ink bg-cherry p-1 text-cloud"
                      aria-label="Remove sticker"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2 grid grid-cols-1 gap-2 font-mono text-[10px] font-bold text-ink sm:grid-cols-3">
                    <label>
                      X: {Math.round(item.x * 100)}%
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.02}
                        value={item.x}
                        onChange={(e) =>
                          updateSticker(item.id, { x: Number(e.target.value) })
                        }
                        className="w-full accent-digitalblue"
                      />
                    </label>
                    <label>
                      Y: {Math.round(item.y * 100)}%
                      <input
                        type="range"
                        min={0.05}
                        max={0.95}
                        step={0.02}
                        value={item.y}
                        onChange={(e) =>
                          updateSticker(item.id, { y: Number(e.target.value) })
                        }
                        className="w-full accent-digitalblue"
                      />
                    </label>
                    <label>
                      SIZE: {item.scale.toFixed(1)}×
                      <input
                        type="range"
                        min={0.5}
                        max={2.2}
                        step={0.1}
                        value={item.scale}
                        onChange={(e) =>
                          updateSticker(item.id, { scale: Number(e.target.value) })
                        }
                        className="w-full accent-digitalblue"
                      />
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Integrated Side Buddy Mascot Editor */}
      <div className="border-t-2 border-ink pt-4">
        <SideBuddyEditor />
      </div>
    </div>
  );
};
