import React from 'react';
import { Download, Loader2, Video } from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { useToast } from '../../contexts/useToast';
import { RetroProgressBar } from '../ui/RetroProgressBar';
import { RetroWindow } from '../ui/RetroWindow';

interface VideoGeneratorProps {
  isGenerating: boolean;
  progress: number;
  videoUrl: string | null;
  videoExt: 'webm' | 'mp4';
  disabled: boolean;
  onGenerate: (autoDownload?: boolean) => Promise<Blob | undefined>;
}

export const VideoGenerator: React.FC<VideoGeneratorProps> = ({
  isGenerating,
  progress,
  videoUrl,
  videoExt,
  disabled,
  onGenerate,
}) => {
  const { showToast } = useToast();
  const perPhotoMs = useSessionStore(
    (s) => s.exportSettings.videoDurationPerPhotoMs
  );
  const updateExportSettings = useSessionStore((s) => s.updateExportSettings);

  const handleClick = async (download: boolean) => {
    try {
      await onGenerate(download);
      showToast(
        download ? 'Animated Video Reel downloaded!' : 'Video Reel ready to watch!',
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Video export failed.', 'error');
    }
  };

  return (
    <RetroWindow
      title="Smooth Video Reel"
      icon={<Video className="h-3.5 w-3.5" />}
      titleBarColor="aqua"
      bodyClassName="p-3.5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-ink">SLIDE DURATION:</span>
        <select
          value={perPhotoMs}
          onChange={(e) =>
            updateExportSettings({
              videoDurationPerPhotoMs: Number(e.target.value),
            })
          }
          className="retro-input px-2.5 py-1 font-mono text-xs font-bold"
          aria-label="Video slide duration"
        >
          <option value={1000}>Snappy (1.0s)</option>
          <option value={1400}>Smooth (1.4s)</option>
          <option value={2000}>Dreamy (2.0s)</option>
        </select>
      </div>

      {isGenerating && (
        <RetroProgressBar progress={progress} label="RECORDING CANVAS VIDEO..." />
      )}

      {videoUrl && (
        <div className="border-2 border-ink bg-ink p-1">
          <video
            src={videoUrl}
            controls
            loop
            playsInline
            className="mx-auto max-h-60 w-full object-contain"
          />
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          disabled={disabled || isGenerating}
          onClick={() => handleClick(false)}
          className="retro-btn retro-btn-white inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs uppercase"
        >
          {isGenerating ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Video className="h-3.5 w-3.5" />
          )}
          <span>{videoUrl ? 'Re-render' : 'Render Video'}</span>
        </button>

        <button
          type="button"
          disabled={disabled || isGenerating}
          onClick={() => handleClick(true)}
          className="retro-btn retro-btn-blue inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs uppercase"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Save .{videoExt.toUpperCase()}</span>
        </button>
      </div>
    </RetroWindow>
  );
};
