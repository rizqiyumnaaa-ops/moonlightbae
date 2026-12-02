import React, { useRef } from 'react';
import { Check, Trash2, Upload } from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { useToast } from '../../contexts/useToast';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import { SIDE_BUDDIES } from '../../templates/stickers';
import { readFileAsDataUrl, validateImageFile } from '../../utils/fileValidation';

export const SideBuddyEditor: React.FC = () => {
  const { sideBuddy, updateSideBuddy } = usePhotoEditor();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleUploadBuddy = async (file: File | undefined) => {
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      showToast(check.error || 'Invalid Side Buddy image.', 'error');
      return;
    }
    try {
      const url = await readFileAsDataUrl(file);
      updateSideBuddy({
        enabled: true,
        buddyId: 'custom',
        customImageUrl: url,
      });
      showToast('Custom Side Buddy attached!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Upload failed.', 'error');
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileRef}
        type="file"
        accept={APP_CONFIG.acceptedExtensions}
        onChange={(e) => {
          handleUploadBuddy(e.target.files?.[0]);
          e.target.value = '';
        }}
        className="hidden"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-babypink p-3">
        <div className="min-w-0">
          <h4 className="font-pixelify text-sm font-bold text-ink">
            Side Buddy Mascot
          </h4>
          <p className="font-mono text-[10px] text-ink/75">
            Attach a Y2K buddy or photo to the strip edge
          </p>
        </div>
        <button
          type="button"
          onClick={() => updateSideBuddy({ enabled: !sideBuddy.enabled })}
          className={`retro-btn shrink-0 px-3 py-1 text-[11px] uppercase ${
            sideBuddy.enabled ? 'bg-aquapixel' : 'bg-cloud'
          }`}
        >
          {sideBuddy.enabled ? 'Active' : 'Enable'}
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {SIDE_BUDDIES.map((buddy) => {
          const active = sideBuddy.enabled && sideBuddy.buddyId === buddy.id;
          return (
            <button
              key={buddy.id}
              type="button"
              onClick={() =>
                updateSideBuddy({
                  enabled: true,
                  buddyId: buddy.id,
                })
              }
              className={`flex items-center gap-2 border-2 border-ink p-2 text-left transition ${
                active ? 'bg-butter shadow-hard-sm' : 'bg-cloud hover:bg-babypink'
              }`}
            >
              <img src={buddy.previewUrl} alt={buddy.name} className="h-10 w-10 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <span className="truncate font-pixelify text-xs font-bold text-ink">
                    {buddy.name}
                  </span>
                  {active && <Check className="h-3.5 w-3.5 shrink-0 text-ink" />}
                </div>
                <p className="truncate text-[10px] text-ink/75">{buddy.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="retro-btn retro-btn-lavender inline-flex w-full items-center justify-center gap-2 py-2 text-xs uppercase"
      >
        <Upload className="h-3.5 w-3.5" />
        <span>Upload Custom Side Buddy</span>
      </button>

      {sideBuddy.enabled && (
        <div className="space-y-3 border-2 border-ink bg-cloud p-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-xs font-bold uppercase text-ink">
              Position &amp; Scale
            </span>
            <button
              type="button"
              onClick={() =>
                updateSideBuddy({ enabled: false, customImageUrl: null })
              }
              className="retro-btn retro-btn-red inline-flex items-center gap-1 px-2.5 py-1 text-[10px] uppercase"
            >
              <Trash2 className="h-3 w-3" />
              <span>Remove</span>
            </button>
          </div>

          <div className="flex gap-2">
            {(['left', 'right'] as const).map((side) => (
              <button
                key={side}
                type="button"
                onClick={() => updateSideBuddy({ side })}
                className={`flex-1 border-2 border-ink py-1 font-mono text-xs font-bold uppercase ${
                  sideBuddy.side === side ? 'bg-skyblue' : 'bg-cloud'
                }`}
              >
                {side} Edge
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-2.5 font-mono text-[10px] font-bold text-ink sm:grid-cols-2">
            <label>
              VERTICAL: {Math.round(sideBuddy.offsetY * 100)}%
              <input
                type="range"
                min={0.1}
                max={0.92}
                step={0.02}
                value={sideBuddy.offsetY}
                onChange={(e) =>
                  updateSideBuddy({ offsetY: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>
            <label>
              SIZE: {sideBuddy.scale.toFixed(2)}×
              <input
                type="range"
                min={0.5}
                max={1.8}
                step={0.05}
                value={sideBuddy.scale}
                onChange={(e) =>
                  updateSideBuddy({ scale: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>
            <label>
              EDGE SHIFT: {sideBuddy.offsetX}px
              <input
                type="range"
                min={-30}
                max={30}
                value={sideBuddy.offsetX}
                onChange={(e) =>
                  updateSideBuddy({ offsetX: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>
            <label>
              TILT: {sideBuddy.rotation}°
              <input
                type="range"
                min={-45}
                max={45}
                value={sideBuddy.rotation}
                onChange={(e) =>
                  updateSideBuddy({ rotation: Number(e.target.value) })
                }
                className="w-full accent-digitalblue"
              />
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
