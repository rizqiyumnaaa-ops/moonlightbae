import React, { useState } from 'react';
import {
  Download,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  RotateCcw,
  Share2,
} from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { useToast } from '../../contexts/useToast';
import { usePhotoExport } from '../../hooks/usePhotoExport';
import { TEMPLATES } from '../../templates/templates';
import { renderPhotoStripCanvas } from '../../utils/stripRenderer';
import { PhotoStripPreview } from '../editor/PhotoStripPreview';
import { Modal } from '../ui/Modal';
import { FloppyIcon, PixelStar } from '../ui/PixelAssets';
import { RetroProgressBar } from '../ui/RetroProgressBar';
import { RetroWindow } from '../ui/RetroWindow';
import { GIFGenerator } from './GIFGenerator';
import { VideoGenerator } from './VideoGenerator';

interface ExportPanelProps {
  onStartNewSession: () => void;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({ onStartNewSession }) => {
  const session = useSessionStore();
  const updateExportSettings = useSessionStore((s) => s.updateExportSettings);
  const { showToast } = useToast();

  const {
    activeTask,
    progress,
    generatedGifUrl,
    generatedVideoUrl,
    generatedVideoExt,
    exportPng,
    generateAndDownloadGif,
    generateAndDownloadVideo,
    downloadOriginalPhoto,
    downloadAllOriginals,
    shareCreation,
  } = usePhotoExport();

  const [fullPreviewSrc, setFullPreviewSrc] = useState<string | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const activePhotos = session.photos
    .slice(0, session.shotCount)
    .map((p, idx) => ({ photo: p, idx }))
    .filter((item): item is { photo: NonNullable<typeof item.photo>; idx: number } =>
      Boolean(item.photo?.dataUrl)
    );

  const hasPhotos = activePhotos.length > 0;
  const tpl = TEMPLATES[session.selectedTemplate];
  const baseDim = tpl.dimensions[session.shotCount];

  const handleOpenFullPreview = async () => {
    try {
      const canvas = await renderPhotoStripCanvas(session, {
        scale: session.exportSettings.pngScale,
        includeBackdrop: session.exportSettings.includeBackdropInPng,
      });
      setFullPreviewSrc(canvas.toDataURL('image/png'));
    } catch {
      showToast('Could not render full preview.', 'error');
    }
  };

  const handleDownloadPng = async () => {
    try {
      await exportPng();
      showToast('High-res PNG saved to your device!', 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'PNG export failed.', 'error');
    }
  };

  const handleShare = async () => {
    try {
      const res = await shareCreation();
      showToast(
        res === 'shared'
          ? 'Shared via device share sheet!'
          : 'Web Share unavailable — PNG saved to device instead!',
        'success'
      );
    } catch (err) {
      if ((err as Error)?.name === 'AbortError') return;
      showToast(err instanceof Error ? err.message : 'Unable to share.', 'error');
    }
  };

  return (
    <>
      <div className="grid items-start gap-5 sm:gap-6 lg:grid-cols-12">
        {/* Left Final Photo Strip Viewer */}
        <div className="min-w-0 lg:col-span-6">
          <PhotoStripPreview
            onOpenFullPreview={handleOpenFullPreview}
            maxHeightClass="max-h-[340px] sm:max-h-[520px] lg:max-h-[680px]"
          />
        </div>

        {/* Right File Saving Dialog Stack */}
        <div className="min-w-0 space-y-4 lg:col-span-6">
          <RetroWindow
            title="Save Your Creation"
            icon={<FloppyIcon className="h-4 w-4" />}
            titleBarColor="pink"
            statusBarText={`SESSION: ${session.sessionId}`}
            statusRightText={`${Math.round(
              baseDim.width * session.exportSettings.pngScale
            )}×${Math.round(baseDim.height * session.exportSettings.pngScale)} PX`}
            bodyClassName="p-3 sm:p-4 space-y-4"
          >
            <div className="flex items-start justify-between gap-3 border-b-2 border-ink pb-3">
              <div className="min-w-0">
                <h2 className="font-pixelify text-xl font-bold text-ink sm:text-2xl">
                  YOUR MEMORIES ARE READY!
                </h2>
                <p className="font-mono text-xs text-digitalblue">
                  Choose PNG, GIF, Video, or save raw camera frames to device
                </p>
              </div>
              <PixelStar className="h-6 w-6 shrink-0 sm:h-7 sm:w-7" fill="#F3D477" />
            </div>

            {/* Resolution & Backdrop Options */}
            <div className="grid gap-3 border-2 border-ink bg-babypink p-3 sm:grid-cols-2">
              <label className="block font-mono text-[11px] font-bold text-ink">
                <span className="mb-1 block">PNG RESOLUTION:</span>
                <select
                  value={session.exportSettings.pngScale}
                  onChange={(e) =>
                    updateExportSettings({
                      pngScale: Number(e.target.value) as 1 | 1.5 | 2,
                    })
                  }
                  className="retro-input w-full px-2 py-1.5 text-xs"
                >
                  <option value={1}>
                    Standard ({baseDim.width}×{baseDim.height})
                  </option>
                  <option value={1.5}>
                    Retina 1.5× ({Math.round(baseDim.width * 1.5)}×
                    {Math.round(baseDim.height * 1.5)})
                  </option>
                  <option value={2}>
                    Ultra Print 2× ({baseDim.width * 2}×{baseDim.height * 2})
                  </option>
                </select>
              </label>

              <label className="flex cursor-pointer items-center gap-2 self-end border-2 border-ink bg-cloud px-3 py-2 font-mono text-[11px] font-bold text-ink">
                <input
                  type="checkbox"
                  checked={session.exportSettings.includeBackdropInPng}
                  onChange={(e) =>
                    updateExportSettings({
                      includeBackdropInPng: e.target.checked,
                    })
                  }
                  className="h-4 w-4 accent-digitalblue"
                />
                <span>Wrap Backdrop</span>
              </label>
            </div>

            {(activeTask === 'png' || activeTask === 'share') && (
              <RetroProgressBar progress={progress} label="SAVING FILE TO DISK..." />
            )}

            {/* Main Save Buttons */}
            <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
              <button
                type="button"
                disabled={!hasPhotos || activeTask !== 'idle'}
                onClick={handleDownloadPng}
                className="retro-btn retro-btn-primary col-span-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs uppercase sm:flex-1"
              >
                {activeTask === 'png' ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                <span>Save PNG to Device</span>
              </button>

              <button
                type="button"
                disabled={!hasPhotos || activeTask !== 'idle'}
                onClick={handleShare}
                className="retro-btn retro-btn-blue inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs uppercase sm:px-4"
              >
                <Share2 className="h-4 w-4 shrink-0" />
                <span>Share</span>
              </button>

              <button
                type="button"
                disabled={!hasPhotos}
                onClick={handleOpenFullPreview}
                className="retro-btn retro-btn-yellow inline-flex items-center justify-center gap-1.5 px-3 py-2.5 text-xs uppercase sm:px-4"
              >
                <Maximize2 className="h-4 w-4 shrink-0" />
                <span>Full Preview</span>
              </button>
            </div>
          </RetroWindow>

          {/* GIF & Video Export Windows */}
          <GIFGenerator
            isGenerating={activeTask === 'gif'}
            progress={activeTask === 'gif' ? progress : 0}
            gifUrl={generatedGifUrl}
            disabled={!hasPhotos || (activeTask !== 'idle' && activeTask !== 'gif')}
            onGenerate={generateAndDownloadGif}
          />

          <VideoGenerator
            isGenerating={activeTask === 'video'}
            progress={activeTask === 'video' ? progress : 0}
            videoUrl={generatedVideoUrl}
            videoExt={generatedVideoExt}
            disabled={!hasPhotos || (activeTask !== 'idle' && activeTask !== 'video')}
            onGenerate={generateAndDownloadVideo}
          />

          {/* Original Raw Frames & Reset */}
          <RetroWindow
            title="Original Camera Shots"
            icon={<ImageIcon className="h-3.5 w-3.5" />}
            titleBarColor="yellow"
            bodyClassName="p-3.5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-ink">
                ORIGINAL PHOTOS ({activePhotos.length})
              </span>
              <button
                type="button"
                disabled={!hasPhotos}
                onClick={downloadAllOriginals}
                className="retro-btn retro-btn-white px-3 py-1 text-[10px] uppercase"
              >
                Save All Raw
              </button>
            </div>

            {hasPhotos && (
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {activePhotos.map(({ photo, idx }) => (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => downloadOriginalPhoto(idx)}
                    className="group relative overflow-hidden border-2 border-ink bg-babypink"
                    title={`Save original photo ${idx + 1}`}
                  >
                    <img
                      src={photo.dataUrl}
                      alt={`Original ${idx + 1}`}
                      className="aspect-square w-full object-cover"
                    />
                    <span className="absolute bottom-1 right-1 border border-ink bg-ink/85 px-1.5 py-0.5 font-vt text-xs text-butter sm:hidden">
                      ↓ 0{idx + 1}
                    </span>
                    <span className="absolute inset-0 hidden items-center justify-center bg-ink/70 font-vt text-base text-butter opacity-0 transition group-hover:opacity-100 sm:flex">
                      ↓ 0{idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="border-t-2 border-ink pt-3">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="retro-btn retro-btn-red inline-flex w-full items-center justify-center gap-2 py-2.5 text-xs uppercase"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Start New Session</span>
              </button>
            </div>
          </RetroWindow>
        </div>
      </div>

      {/* Fullscreen Preview Modal */}
      <Modal
        open={Boolean(fullPreviewSrc)}
        onClose={() => setFullPreviewSrc(null)}
        title="Full-Resolution Photo Strip"
        subtitle={`${Math.round(baseDim.width * session.exportSettings.pngScale)} × ${Math.round(
          baseDim.height * session.exportSettings.pngScale
        )} px`}
        maxWidthClass="max-w-2xl"
      >
        {fullPreviewSrc && (
          <div className="flex flex-col items-center gap-4">
            <img
              src={fullPreviewSrc}
              alt="Full resolution rendered strip"
              className="max-h-[72vh] w-auto border-2 border-ink shadow-hard"
            />
            <button
              type="button"
              onClick={handleDownloadPng}
              className="retro-btn retro-btn-primary inline-flex items-center gap-2 px-6 py-2 text-xs uppercase"
            >
              <Download className="h-4 w-4" />
              <span>Save Full PNG</span>
            </button>
          </div>
        )}
      </Modal>

      {/* Start New Session Confirmation */}
      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Start New Session?"
        subtitle="Clear current session and begin a fresh roll"
      >
        <p className="text-sm text-ink/90">
          Make sure you have saved your PNG, GIF, or Video first. Starting a new
          session will clear all captured photos and editor layers.
        </p>
        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={() => setConfirmResetOpen(false)}
            className="retro-btn retro-btn-white px-4 py-2 text-xs uppercase"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmResetOpen(false);
              onStartNewSession();
            }}
            className="retro-btn retro-btn-red px-5 py-2 text-xs uppercase"
          >
            Yes, Start Fresh
          </button>
        </div>
      </Modal>
    </>
  );
};
