import React, { useRef, useState } from 'react';
import { Check, ImagePlus, Upload, X } from 'lucide-react';
import { APP_CONFIG } from '../../config/constants';
import { useToast } from '../../contexts/useToast';
import { readFileAsDataUrl, validateImageFile } from '../../utils/fileValidation';
import { Modal } from '../ui/Modal';
import { RetroWindow } from '../ui/RetroWindow';

interface PhotoUploaderProps {
  targetSlotIndex: number;
  shotCount: number;
  onConfirmUpload: (slotIndex: number, dataUrl: string) => void;
  uploaderRef?: React.RefObject<HTMLDivElement | null>;
}

interface PendingUploadItem {
  dataUrl: string;
  fileName: string;
  slotIndex: number;
}

export const PhotoUploader: React.FC<PhotoUploaderProps> = ({
  targetSlotIndex,
  shotCount,
  onConfirmUpload,
  uploaderRef,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { showToast } = useToast();

  const [isDragging, setIsDragging] = useState(false);
  const [pendingItems, setPendingItems] = useState<PendingUploadItem[]>([]);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const maxBatch = Math.min(files.length, shotCount);
    const loaded: PendingUploadItem[] = [];

    for (let i = 0; i < maxBatch; i++) {
      const file = files[i];
      const check = validateImageFile(file);
      if (!check.valid) {
        showToast(check.error || 'Invalid image file.', 'error');
        continue;
      }

      try {
        const dataUrl = await readFileAsDataUrl(file);
        const slotIdx = (targetSlotIndex + loaded.length) % shotCount;
        loaded.push({
          dataUrl,
          fileName: file.name,
          slotIndex: slotIdx,
        });
      } catch (err) {
        showToast(
          err instanceof Error ? err.message : 'Unable to preview image.',
          'error'
        );
      }
    }

    if (loaded.length > 0) {
      setPendingItems(loaded);
    }
  };

  const confirm = () => {
    if (pendingItems.length === 0) return;
    pendingItems.forEach((item) => {
      onConfirmUpload(item.slotIndex, item.dataUrl);
    });
    if (pendingItems.length === 1) {
      showToast(
        `Uploaded photo into Slot 0${pendingItems[0].slotIndex + 1}`,
        'success'
      );
    } else {
      showToast(
        `Uploaded ${pendingItems.length} photos into slots!`,
        'success'
      );
    }
    setPendingItems([]);
  };

  return (
    <>
      <RetroWindow
        title="Upload Photos"
        titleBarColor="lavender"
        bodyClassName="p-3"
      >
        <div
          ref={uploaderRef}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            handleFiles(e.dataTransfer.files);
          }}
          className={`border-2 border-dashed border-ink p-4 text-center transition ${
            isDragging ? 'bg-butter/70' : 'bg-babypink/75 hover:bg-babypink'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept={APP_CONFIG.acceptedExtensions}
            onChange={(e) => {
              handleFiles(e.target.files);
              e.target.value = '';
            }}
            className="hidden"
          />

          <div className="mx-auto flex h-10 w-10 items-center justify-center border-2 border-ink bg-cloud shadow-hard-sm">
            <ImagePlus className="h-5 w-5 text-ink" />
          </div>
          <h4 className="mt-2.5 font-pixelify text-base font-bold text-ink">
            Drop Photo(s) Into Slot 0{targetSlotIndex + 1}
          </h4>
          <p className="mt-0.5 font-mono text-[10px] text-ink/80">
            SINGLE OR MULTI-FILE • JPG, JPEG, PNG, WEBP • MAX 15 MB
          </p>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="retro-btn retro-btn-blue mt-3 inline-flex items-center gap-1.5 px-4 py-1.5 text-xs uppercase"
          >
            <Upload className="h-3.5 w-3.5" />
            <span>Browse Files</span>
          </button>
        </div>
      </RetroWindow>

      <Modal
        open={pendingItems.length > 0}
        onClose={() => setPendingItems([])}
        title="Upload Preview"
        subtitle={
          pendingItems.length === 1
            ? pendingItems[0].fileName
            : `${pendingItems.length} files queued for upload`
        }
      >
        {pendingItems.length > 0 && (
          <div className="space-y-4">
            <div
              className={`grid gap-3 ${
                pendingItems.length > 1 ? 'sm:grid-cols-2' : ''
              }`}
            >
              {pendingItems.map((item, idx) => (
                <div
                  key={`${item.fileName}-${idx}`}
                  className="space-y-2 border-2 border-ink bg-babypink p-2"
                >
                  <div className="overflow-hidden border-2 border-ink bg-ink p-1">
                    <img
                      src={item.dataUrl}
                      alt={`Upload preview ${item.fileName}`}
                      className="mx-auto max-h-60 w-full object-contain"
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate font-mono text-[10px] font-bold text-ink">
                      {item.fileName}
                    </span>
                    <select
                      aria-label={`Assign ${item.fileName} to slot`}
                      value={item.slotIndex}
                      onChange={(e) => {
                        const nextSlot = Number(e.target.value);
                        setPendingItems((prev) =>
                          prev.map((p, pIdx) =>
                            pIdx === idx ? { ...p, slotIndex: nextSlot } : p
                          )
                        );
                      }}
                      className="retro-input px-2 py-1 font-mono text-[11px]"
                    >
                      {Array.from({ length: shotCount }, (_, i) => (
                        <option key={i} value={i}>
                          Slot 0{i + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingItems([])}
                className="retro-btn retro-btn-white inline-flex items-center gap-1 px-4 py-2 text-xs uppercase"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
              <button
                type="button"
                onClick={confirm}
                className="retro-btn retro-btn-primary inline-flex items-center gap-1 px-5 py-2 text-xs uppercase"
              >
                <Check className="h-3.5 w-3.5" />
                <span>
                  {pendingItems.length === 1
                    ? 'Use Photo'
                    : `Use ${pendingItems.length} Photos`}
                </span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};
