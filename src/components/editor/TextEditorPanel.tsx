import React, { useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Plus,
  Trash2,
  Type,
} from 'lucide-react';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import type { CustomTextLayer, PhotoboothSessionState } from '../../types/photobooth';

export const TextEditorPanel: React.FC = () => {
  const {
    textLayers,
    customCaption,
    showDateStamp,
    dateFormat,
    showStarDecorations,
    showFrameDecorations,
    addTextLayer,
    updateTextLayer,
    removeTextLayer,
    setCustomCaption,
    setShowDateStamp,
    setDateFormat,
    setShowStarDecorations,
    setShowFrameDecorations,
  } = usePhotoEditor();

  const [newText, setNewText] = useState('');

  const handleAddText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newText.trim()) return;
    addTextLayer(newText.trim());
    setNewText('');
  };

  return (
    <div className="space-y-4">
      {/* Strip Footer Caption & Date Stamp */}
      <div className="space-y-3 border-2 border-ink bg-babypink p-3.5">
        <h4 className="font-mono text-xs font-bold uppercase text-digitalblue">
          Strip Caption &amp; Timestamp
        </h4>

        <div>
          <label className="mb-1 block font-mono text-[11px] font-bold text-ink">
            FOOTER CAPTION
          </label>
          <input
            type="text"
            maxLength={42}
            value={customCaption}
            onChange={(e) => setCustomCaption(e.target.value)}
            placeholder="Y2K PHOTO STUDIO // 2004"
            className="retro-input w-full px-3 py-1.5 font-mono text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs font-bold text-ink">
            <input
              type="checkbox"
              checked={showDateStamp}
              onChange={(e) => setShowDateStamp(e.target.checked)}
              className="h-4 w-4 accent-digitalblue"
            />
            <span>Date Stamp</span>
          </label>

          {showDateStamp && (
            <select
              value={dateFormat}
              onChange={(e) =>
                setDateFormat(e.target.value as PhotoboothSessionState['dateFormat'])
              }
              className="retro-input px-2.5 py-1 font-mono text-xs"
            >
              <option value="YYYY.MM.DD">2026.12.02</option>
              <option value="MM/DD/YY">12/02/26</option>
              <option value="DD MMM YYYY">02 DEC 2026</option>
            </select>
          )}
        </div>

        <div className="flex flex-wrap gap-4 border-t border-ink/25 pt-2.5">
          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs font-bold text-ink">
            <input
              type="checkbox"
              checked={showStarDecorations}
              onChange={(e) => setShowStarDecorations(e.target.checked)}
              className="h-4 w-4 accent-digitalblue"
            />
            <span>Pixel Stars</span>
          </label>

          <label className="flex cursor-pointer items-center gap-2 font-mono text-xs font-bold text-ink">
            <input
              type="checkbox"
              checked={showFrameDecorations}
              onChange={(e) => setShowFrameDecorations(e.target.checked)}
              className="h-4 w-4 accent-digitalblue"
            />
            <span>Frame Border</span>
          </label>
        </div>
      </div>

      {/* Floating Custom Text Editor */}
      <div className="space-y-3 border-2 border-ink bg-cloud p-3.5">
        <h4 className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-digitalblue">
          <Type className="h-3.5 w-3.5" />
          <span>Custom Text Overlay</span>
        </h4>

        <form onSubmit={handleAddText} className="flex min-w-0 gap-2">
          <input
            type="text"
            maxLength={32}
            value={newText}
            onChange={(e) => setNewText(e.target.value)}
            placeholder="e.g. XOXO, BESTIES 2004..."
            className="retro-input min-w-0 flex-1 px-2.5 py-1.5 font-mono text-xs sm:px-3"
          />
          <button
            type="submit"
            className="retro-btn retro-btn-primary inline-flex shrink-0 items-center gap-1 px-3 py-1.5 text-xs uppercase sm:px-3.5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </form>

        {textLayers.map((layer) => (
          <div
            key={layer.id}
            className="space-y-2.5 border-2 border-ink bg-babypink/60 p-3"
          >
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="text"
                value={layer.text}
                onChange={(e) =>
                  updateTextLayer(layer.id, { text: e.target.value })
                }
                className="retro-input min-w-0 flex-1 px-2.5 py-1 font-mono text-xs font-bold"
              />
              <select
                value={layer.fontFamily}
                onChange={(e) =>
                  updateTextLayer(layer.id, {
                    fontFamily: e.target.value as CustomTextLayer['fontFamily'],
                  })
                }
                className="retro-input px-2 py-1 font-mono text-[11px]"
              >
                <option value="display">Pixelify Sans</option>
                <option value="pixel">VT323</option>
                <option value="mono">Space Mono</option>
                <option value="sans">Inter</option>
              </select>
              <input
                type="color"
                value={layer.color}
                onChange={(e) =>
                  updateTextLayer(layer.id, { color: e.target.value })
                }
                className="h-7 w-8 cursor-pointer border-2 border-ink"
              />
              <button
                type="button"
                onClick={() => removeTextLayer(layer.id)}
                className="border border-ink bg-cherry p-1 text-cloud"
                aria-label="Delete text layer"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Alignment + Position + Size */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1">
                {(
                  [
                    { id: 'left', icon: AlignLeft },
                    { id: 'center', icon: AlignCenter },
                    { id: 'right', icon: AlignRight },
                  ] as const
                ).map((a) => {
                  const Icon = a.icon;
                  const active = (layer.align || 'center') === a.id;
                  return (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => updateTextLayer(layer.id, { align: a.id })}
                      className={`border border-ink p-1 ${
                        active ? 'bg-butter' : 'bg-cloud'
                      }`}
                      title={`Align ${a.id}`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </button>
                  );
                })}
              </div>

              <span className="font-vt text-sm text-ink">
                SIZE: {layer.fontSize}PX
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2 font-mono text-[10px] font-bold text-ink sm:grid-cols-3">
              <label>
                X: {Math.round(layer.x * 100)}%
                <input
                  type="range"
                  min={0.1}
                  max={0.9}
                  step={0.02}
                  value={layer.x}
                  onChange={(e) =>
                    updateTextLayer(layer.id, { x: Number(e.target.value) })
                  }
                  className="w-full accent-digitalblue"
                />
              </label>
              <label>
                Y: {Math.round(layer.y * 100)}%
                <input
                  type="range"
                  min={0.05}
                  max={0.95}
                  step={0.02}
                  value={layer.y}
                  onChange={(e) =>
                    updateTextLayer(layer.id, { y: Number(e.target.value) })
                  }
                  className="w-full accent-digitalblue"
                />
              </label>
              <label>
                SIZE
                <input
                  type="range"
                  min={16}
                  max={54}
                  value={layer.fontSize}
                  onChange={(e) =>
                    updateTextLayer(layer.id, { fontSize: Number(e.target.value) })
                  }
                  className="w-full accent-digitalblue"
                />
              </label>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
