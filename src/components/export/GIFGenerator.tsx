import React from 'react';
import { Download, Film, Loader2 } from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { useToast } from '../../contexts/useToast';
import { RetroProgressBar } from '../ui/RetroProgressBar';
import { RetroWindow } from '../ui/RetroWindow';

interface GIFGeneratorProps {
  isGenerating: boolean;
  progress: number;
  gifUrl: string | null;
  disabled: boolean;
  onGenerate: (autoDownload?: boolean) => Promise<Blob | undefined>;
}

export const GIFGenerator: React.FC<GIFGeneratorProps> = ({
  isGenerating,
  progress,
  gifUrl,
  disabled,
  onGenerate,
}) => {
  const { showToast } = useToast();
  const gifFrameDelayMs = useSessionStore((s) => s.exportSettings.gifFrameDelayMs);
  const updateExportSettings = useSessionStore((s) => s.updateExportSettings);

  const handleClick = async (download: boolean) => {
    try {
      await onGenerate(download);
      showToast(
        download ? 'Animated GIF downloaded!' : 'Animated GIF preview ready!',
        'success'
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'GIF export failed.', 'error');
    }
  };

  return (
    <RetroWindow
      title="Animated GIF Booth"
      icon={<Film className="h-3.5 w-3.5" />}
      titleBarColor="lavender"
      bodyClassName="p-3.5 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold text-ink">FRAME DELAY:</span>
        <select
          value={gifFrameDelayMs}
          onChange={(e) =>
            updateExportSettings({ gifFrameDelayMs: Number(e.target.value) })
          }
          className="retro-input px-2.5 py-1 font-mono text-xs font-bold"
          aria-label="GIF frame speed"
        >
          <option value={450}>Fast (0.45s)</option>
          <option value={650}>Classic (0.65s)</option>
          <option value={950}>Cozy (0.95s)</option>
        </select>
      </div>

      {isGenerating && (
        <RetroProgressBar progress={progress} label="ENCODING GIF FRAMES..." />
      )}

      {gifUrl && (
        <div className="border-2 border-ink bg-babypink p-2">
          <img
            src={gifUrl}
            alt="Generated photobooth GIF"
            className="mx-auto max-h-56 border border-ink object-contain"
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
            <Film className="h-3.5 w-3.5" />
          )}
          <span>{gifUrl ? 'Re-Preview' : 'Preview GIF'}</span>
        </button>

        <button
          type="button"
          disabled={disabled || isGenerating}
          onClick={() => handleClick(true)}
          className="retro-btn retro-btn-yellow inline-flex flex-1 items-center justify-center gap-1.5 px-3 py-2 text-xs uppercase"
        >
          <Download className="h-3.5 w-3.5" />
          <span>Save .GIF</span>
        </button>
      </div>
    </RetroWindow>
  );
};
