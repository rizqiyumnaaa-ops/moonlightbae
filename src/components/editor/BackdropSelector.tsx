import React, { useRef } from 'react';
import { Check, Upload } from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { useToast } from '../../contexts/useToast';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import { BACKDROP_LIST } from '../../templates/backdrops';
import { readFileAsDataUrl, validateImageFile } from '../../utils/fileValidation';

export const BackdropSelector: React.FC = () => {
  const { backdrop, customBackdropUrl, setBackdrop } = usePhotoEditor();
  const { showToast } = useToast();
  const fileRef = useRef<HTMLInputElement | null>(null);

  const handleUpload = async (file: File | undefined) => {
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      showToast(check.error || 'Invalid backdrop image.', 'error');
      return;
    }
    try {
      const dataUrl = await readFileAsDataUrl(file);
      setBackdrop('custom-upload', dataUrl);
      showToast('Custom backdrop applied!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to load backdrop.', 'error');
    }
  };

  return (
    <div className="space-y-4">
      <input
        ref={fileRef}
        type="file"
        accept={APP_CONFIG.acceptedExtensions}
        onChange={(e) => {
          handleUpload(e.target.files?.[0]);
          e.target.value = '';
        }}
        className="hidden"
      />

      <div>
        <h4 className="mb-2 font-mono text-xs font-bold uppercase text-digitalblue">
          Background Selector (7)
        </h4>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {BACKDROP_LIST.map((item) => {
            const active = backdrop === item.id;
            const isCustom = item.id === 'custom-upload';
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (isCustom && !customBackdropUrl) {
                    fileRef.current?.click();
                  } else {
                    setBackdrop(item.id);
                  }
                }}
                className={`border-2 border-ink p-2 text-left transition ${
                  active ? 'bg-butter shadow-hard-sm' : 'bg-cloud hover:bg-babypink'
                }`}
              >
                <div
                  className="relative h-12 w-full overflow-hidden border border-ink"
                  style={
                    isCustom && customBackdropUrl
                      ? {
                          backgroundImage: `url(${customBackdropUrl})`,
                          backgroundSize: 'cover',
                          backgroundPosition: 'center',
                        }
                      : {
                          background: item.previewCss,
                          backgroundSize:
                            item.id === 'cream-studio' || item.id === 'retro-grid'
                              ? '16px 16px'
                              : 'cover',
                        }
                  }
                >
                  {active && (
                    <span className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center border border-ink bg-digitalblue text-cloud">
                      <Check className="h-3 w-3" />
                    </span>
                  )}
                </div>
                <p className="mt-1.5 font-pixelify text-xs font-bold text-ink">
                  {item.name}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={() => fileRef.current?.click()}
        className="retro-btn retro-btn-lavender inline-flex w-full items-center justify-center gap-2 py-2 text-xs uppercase"
      >
        <Upload className="h-3.5 w-3.5" />
        <span>{customBackdropUrl ? 'Replace Custom Backdrop' : 'Upload Custom Backdrop'}</span>
      </button>
    </div>
  );
};
