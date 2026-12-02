import React, { useEffect, useRef, useState } from 'react';
import {
  Download,
  Maximize2,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { useToast } from '../../contexts/useToast';
import { BACKDROPS } from '../../templates/backdrops';
import { TEMPLATES } from '../../templates/templates';
import { renderPhotoStripCanvas } from '../../utils/stripRenderer';
import { Modal } from '../ui/Modal';
import { RetroWindow } from '../ui/RetroWindow';

interface PhotoStripPreviewProps {
  onOpenFullPreview?: () => void;
  showBackdropStage?: boolean;
  maxHeightClass?: string;
}

export const PhotoStripPreview: React.FC<PhotoStripPreviewProps> = ({
  onOpenFullPreview,
  showBackdropStage = true,
  maxHeightClass = 'max-h-[620px]',
}) => {
  const session = useSessionStore();
  const { showToast } = useToast();

  const [previewSrc, setPreviewSrc] = useState<string>('');
  const [rendering, setRendering] = useState(false);
  const [previewZoom, setPreviewZoom] = useState<number>(100);
  const [previewRotation, setPreviewRotation] = useState<number>(0);
  const [useContrastStage, setUseContrastStage] = useState<boolean>(false);
  const [internalFullSrc, setInternalFullSrc] = useState<string | null>(null);

  const renderTokenRef = useRef(0);

  useEffect(() => {
    const token = ++renderTokenRef.current;
    setRendering(true);

    const timer = window.setTimeout(async () => {
      try {
        const snapshot = useSessionStore.getState();
        const canvas = await renderPhotoStripCanvas(snapshot, {
          scale: 0.75,
          includeBackdrop: false,
        });
        if (renderTokenRef.current !== token) return;
        setPreviewSrc(canvas.toDataURL('image/jpeg', 0.92));
      } catch {
        // Ignore transient render aborts
      } finally {
        if (renderTokenRef.current === token) {
          setRendering(false);
        }
      }
    }, 60);

    return () => window.clearTimeout(timer);
  }, [
    session.shotCount,
    session.photos,
    session.selectedTemplate,
    session.selectedFilter,
    session.adjustments,
    session.paperTone,
    session.stickers,
    session.textLayers,
    session.customCaption,
    session.showDateStamp,
    session.dateFormat,
    session.showStarDecorations,
    session.showFrameDecorations,
    session.sideBuddy,
    session.customFrame,
  ]);

  const tpl = TEMPLATES[session.selectedTemplate];
  const dim = tpl.dimensions[session.shotCount];
  const scaleLabel = session.exportSettings.pngScale;

  const backdropStyle: React.CSSProperties =
    session.backdrop === 'custom-upload' && session.customBackdropUrl
      ? {
          backgroundImage: `url(${session.customBackdropUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }
      : {
          background: BACKDROPS[session.backdrop].previewCss,
          backgroundSize: session.backdrop === 'retro-grid' ? '28px 28px' : 'cover',
        };

  const handleQuickDownloadPreview = async () => {
    try {
      const snapshot = useSessionStore.getState();
      const canvas = await renderPhotoStripCanvas(snapshot, {
        scale: snapshot.exportSettings.pngScale,
        includeBackdrop: snapshot.exportSettings.includeBackdropInPng,
      });
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `y2k-studio-preview-${snapshot.sessionId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast('Downloaded full-resolution preview PNG!', 'success');
    } catch {
      showToast('Failed to download preview.', 'error');
    }
  };

  const handleFullscreen = async () => {
    if (onOpenFullPreview) {
      onOpenFullPreview();
      return;
    }
    try {
      const snapshot = useSessionStore.getState();
      const canvas = await renderPhotoStripCanvas(snapshot, {
        scale: snapshot.exportSettings.pngScale,
        includeBackdrop: snapshot.exportSettings.includeBackdropInPng,
      });
      setInternalFullSrc(canvas.toDataURL('image/png'));
    } catch {
      showToast('Unable to open fullscreen preview.', 'error');
    }
  };

  return (
    <>
      <RetroWindow
        title={`Photo Strip Preview // ${tpl.name}`}
        titleBarColor="digital"
        statusBarText={`OUTPUT: ${Math.round(dim.width * scaleLabel)}×${Math.round(
          dim.height * scaleLabel
        )} PX • PREVIEW ZOOM: ${previewZoom}%`}
        statusRightText={rendering ? 'SYNCING...' : 'READY'}
        bodyClassName="p-3 flex flex-col gap-2.5"
      >
        {/* Photo Viewer Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-2 border-ink bg-babypink px-2.5 py-1.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setPreviewZoom((z) => Math.max(60, z - 15))}
              className="border border-ink bg-cloud p-1 text-ink hover:bg-butter"
              title="Zoom out preview"
              aria-label="Zoom out preview"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-vt text-base font-bold text-ink">
              {previewZoom}%
            </span>
            <button
              type="button"
              onClick={() => setPreviewZoom((z) => Math.min(145, z + 15))}
              className="border border-ink bg-cloud p-1 text-ink hover:bg-butter"
              title="Zoom in preview"
              aria-label="Zoom in preview"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setPreviewRotation((r) => (r + 90) % 360)}
              className="ml-1 inline-flex items-center gap-1 border border-ink bg-cloud px-2 py-1 font-mono text-[10px] font-bold text-ink hover:bg-skyblue"
              title="Rotate preview display only"
            >
              <RotateCw className="h-3 w-3" />
              <span>{previewRotation}°</span>
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setUseContrastStage((c) => !c)}
              className={`border border-ink px-2 py-1 font-mono text-[10px] font-bold uppercase ${
                useContrastStage ? 'bg-ink text-cloud' : 'bg-cloud text-ink'
              }`}
              title="Toggle high-contrast album backdrop"
            >
              {useContrastStage ? 'Backdrop' : 'Contrast'}
            </button>

            <button
              type="button"
              onClick={handleQuickDownloadPreview}
              className="border border-ink bg-butter px-2 py-1 font-mono text-[10px] font-bold uppercase text-ink hover:bg-cotton"
              title="Download PNG preview"
            >
              <Download className="inline h-3 w-3" />
            </button>

            <button
              type="button"
              onClick={handleFullscreen}
              className="inline-flex items-center gap-1 border border-ink bg-cotton px-2.5 py-1 font-mono text-[10px] font-bold uppercase text-ink hover:bg-skyblue"
            >
              <Maximize2 className="h-3 w-3" />
              <span>Full</span>
            </button>
          </div>
        </div>

        {/* Contrast Album / Backdrop Stage */}
        <div
          style={!useContrastStage && showBackdropStage ? backdropStyle : undefined}
          className={`relative flex min-h-[260px] flex-1 items-start justify-center overflow-auto border-2 border-ink p-3 sm:min-h-[380px] sm:p-5 lg:min-h-[420px] lg:p-7 ${
            useContrastStage || !showBackdropStage ? 'y2k-bg-album-contrast' : ''
          }`}
        >
          {previewSrc ? (
            <img
              src={previewSrc}
              alt="Live rendered photo strip preview"
              style={{
                transform: `scale(${previewZoom / 100}) rotate(${previewRotation}deg)`,
                transformOrigin: previewRotation === 0 ? 'top center' : 'center center',
              }}
              className={`${maxHeightClass} w-auto max-w-full border-2 border-ink object-contain shadow-hard transition-transform duration-150 ${
                rendering ? 'opacity-85' : 'opacity-100'
              }`}
            />
          ) : (
            <div className="flex h-80 w-44 items-center justify-center border-2 border-ink bg-babypink font-vt text-lg text-ink">
              LOADING STRIP...
            </div>
          )}
        </div>
      </RetroWindow>

      {/* Internal Fullscreen Modal when used inside Editor */}
      <Modal
        open={Boolean(internalFullSrc)}
        onClose={() => setInternalFullSrc(null)}
        title="Full-Resolution Strip Preview"
        subtitle={`${Math.round(dim.width * scaleLabel)} × ${Math.round(
          dim.height * scaleLabel
        )} PX`}
        maxWidthClass="max-w-2xl"
      >
        {internalFullSrc && (
          <div className="flex flex-col items-center gap-4">
            <img
              src={internalFullSrc}
              alt="Fullscreen strip"
              className="max-h-[72vh] w-auto border-2 border-ink shadow-hard"
            />
            <button
              type="button"
              onClick={handleQuickDownloadPreview}
              className="retro-btn retro-btn-primary inline-flex items-center gap-2 px-6 py-2 text-xs uppercase"
            >
              <Download className="h-4 w-4" />
              <span>Download PNG</span>
            </button>
          </div>
        )}
      </Modal>
    </>
  );
};
