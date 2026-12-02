import React from 'react';
import { Check } from 'lucide-react';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import { PAPER_TONES, TEMPLATE_LIST } from '../../templates/templates';
import type { PaperToneId } from '../../types/photobooth';

export const TemplateSelector: React.FC = () => {
  const {
    selectedTemplate,
    paperTone,
    customFrame,
    setTemplate,
    setPaperTone,
    updateCustomFrame,
  } = usePhotoEditor();

  return (
    <div className="space-y-5">
      <div>
        <h4 className="mb-2 font-mono text-xs font-bold uppercase text-digitalblue">
          Template Explorer (8 Frames)
        </h4>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {TEMPLATE_LIST.map((tpl) => {
            const active = selectedTemplate === tpl.id;
            const tone = PAPER_TONES[tpl.defaultPaperTone];
            return (
              <button
                key={tpl.id}
                type="button"
                onClick={() => setTemplate(tpl.id)}
                className={`flex items-start gap-2.5 border-2 border-ink p-2.5 text-left transition ${
                  active
                    ? 'bg-butter shadow-hard-sm'
                    : 'bg-cloud hover:bg-babypink'
                }`}
              >
                {/* Mini Thumbnail */}
                <div
                  className="flex h-14 w-9 shrink-0 flex-col justify-between border-2 border-ink p-1"
                  style={{ backgroundColor: tone.bg }}
                >
                  <div className="h-2.5 border border-ink bg-skyblue" />
                  <div className="h-2.5 border border-ink bg-cotton" />
                  <div className="h-2.5 border border-ink bg-lavender" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-1">
                    <span className="border border-ink bg-cotton px-1.5 font-vt text-xs font-bold text-ink">
                      {tpl.badge}
                    </span>
                    {active && <Check className="h-4 w-4 text-ink" />}
                  </div>
                  <p className="mt-1 font-pixelify text-sm font-bold text-ink">
                    {tpl.name}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-tight text-ink/75">
                    {tpl.subtitle}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 6 Paper Tones */}
      <div>
        <h4 className="mb-2 font-mono text-xs font-bold uppercase text-digitalblue">
          Strip Paper Color (6)
        </h4>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {(Object.keys(PAPER_TONES) as PaperToneId[]).map((toneId) => {
            const tone = PAPER_TONES[toneId];
            const active = paperTone === toneId;
            return (
              <button
                key={toneId}
                type="button"
                onClick={() => setPaperTone(toneId)}
                className={`flex flex-col items-center gap-1 border-2 border-ink p-2 transition ${
                  active ? 'bg-butter shadow-hard-sm' : 'bg-cloud hover:bg-babypink'
                }`}
              >
                <span
                  className="h-6 w-6 border-2 border-ink"
                  style={{ backgroundColor: tone.bg }}
                />
                <span className="font-mono text-[10px] font-bold text-ink">
                  {tone.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Custom Frame Sliders */}
      {selectedTemplate === 'custom-frame' && (
        <div className="space-y-3 border-2 border-ink bg-babypink p-3.5">
          <h4 className="font-mono text-xs font-bold uppercase text-ink">
            Custom Frame Geometry
          </h4>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="block text-xs">
              <div className="mb-1 flex justify-between font-mono font-bold text-ink">
                <span>Border</span>
                <span>{customFrame.borderWidth}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={16}
                value={customFrame.borderWidth}
                onChange={(e) =>
                  updateCustomFrame({ borderWidth: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between font-mono font-bold text-ink">
                <span>Corner Radius</span>
                <span>{customFrame.slotRadius}px</span>
              </div>
              <input
                type="range"
                min={0}
                max={32}
                value={customFrame.slotRadius}
                onChange={(e) =>
                  updateCustomFrame({ slotRadius: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between font-mono font-bold text-ink">
                <span>Slot Gap</span>
                <span>{customFrame.slotGap}px</span>
              </div>
              <input
                type="range"
                min={8}
                max={48}
                value={customFrame.slotGap}
                onChange={(e) =>
                  updateCustomFrame({ slotGap: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>

            <label className="block text-xs">
              <div className="mb-1 flex justify-between font-mono font-bold text-ink">
                <span>Side Padding</span>
                <span>{customFrame.paddingX}px</span>
              </div>
              <input
                type="range"
                min={20}
                max={90}
                value={customFrame.paddingX}
                onChange={(e) =>
                  updateCustomFrame({ paddingX: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>
          </div>

          <label className="flex items-center justify-between pt-1 font-mono text-xs font-bold text-ink">
            <span>Border Color</span>
            <input
              type="color"
              value={customFrame.customBorderColor}
              onChange={(e) =>
                updateCustomFrame({ customBorderColor: e.target.value })
              }
              className="h-8 w-14 cursor-pointer border-2 border-ink bg-cloud"
            />
          </label>
        </div>
      )}
    </div>
  );
};
