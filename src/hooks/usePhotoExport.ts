import { useCallback, useEffect, useRef, useState } from 'react';
import { useSessionStore } from '../contexts/useSessionStore';
import { generateSessionGif } from '../utils/gifEncoder';
import { renderPhotoStripCanvas } from '../utils/stripRenderer';
import { generateSessionVideo } from '../utils/videoEncoder';

export type ExportTaskType = 'idle' | 'png' | 'gif' | 'video' | 'share';

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function usePhotoExport() {
  const [activeTask, setActiveTask] = useState<ExportTaskType>('idle');
  const [progress, setProgress] = useState(0);
  const [generatedGifUrl, setGeneratedGifUrl] = useState<string | null>(null);
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [generatedVideoExt, setGeneratedVideoExt] = useState<'webm' | 'mp4'>('webm');

  const gifUrlRef = useRef<string | null>(null);
  const videoUrlRef = useRef<string | null>(null);
  gifUrlRef.current = generatedGifUrl;
  videoUrlRef.current = generatedVideoUrl;

  useEffect(() => {
    return () => {
      if (gifUrlRef.current) URL.revokeObjectURL(gifUrlRef.current);
      if (videoUrlRef.current) URL.revokeObjectURL(videoUrlRef.current);
    };
  }, []);

  const exportPng = useCallback(async () => {
    setActiveTask('png');
    setProgress(25);
    try {
      const state = useSessionStore.getState();
      const canvas = await renderPhotoStripCanvas(state, {
        scale: state.exportSettings.pngScale,
        includeBackdrop: state.exportSettings.includeBackdropInPng,
      });
      setProgress(85);
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('PNG encoding failed.'))),
          'image/png',
          1
        );
      });
      setProgress(100);
      triggerDownload(blob, `moonlightbae-${state.sessionId}.png`);
      return blob;
    } finally {
      setActiveTask('idle');
      setProgress(0);
    }
  }, []);

  const generateAndDownloadGif = useCallback(async (autoDownload = true) => {
    setActiveTask('gif');
    setProgress(5);
    try {
      const state = useSessionStore.getState();
      const blob = await generateSessionGif(state, (p) => setProgress(p));
      const url = URL.createObjectURL(blob);
      setGeneratedGifUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      if (autoDownload) {
        triggerDownload(blob, `moonlightbae-${state.sessionId}.gif`);
      }
      return blob;
    } finally {
      setActiveTask('idle');
      setProgress(0);
    }
  }, []);

  const generateAndDownloadVideo = useCallback(async (autoDownload = true) => {
    setActiveTask('video');
    setProgress(5);
    try {
      const state = useSessionStore.getState();
      const result = await generateSessionVideo(state, (p) => setProgress(p));
      const url = URL.createObjectURL(result.blob);
      setGeneratedVideoUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      setGeneratedVideoExt(result.extension);
      if (autoDownload) {
        triggerDownload(
          result.blob,
          `moonlightbae-${state.sessionId}.${result.extension}`
        );
      }
      return result.blob;
    } finally {
      setActiveTask('idle');
      setProgress(0);
    }
  }, []);

  const downloadOriginalPhoto = useCallback(async (slotIndex: number) => {
    const state = useSessionStore.getState();
    const photo = state.photos[slotIndex];
    if (!photo?.dataUrl) return;
    const res = await fetch(photo.dataUrl);
    const blob = await res.blob();
    triggerDownload(blob, `moonlightbae-shot-${slotIndex + 1}.jpg`);
  }, []);

  const downloadAllOriginals = useCallback(async () => {
    const state = useSessionStore.getState();
    for (let i = 0; i < state.shotCount; i++) {
      if (state.photos[i]?.dataUrl) {
        await downloadOriginalPhoto(i);
      }
    }
  }, [downloadOriginalPhoto]);

  const shareCreation = useCallback(async (): Promise<'shared' | 'copied' | 'downloaded'> => {
    setActiveTask('share');
    setProgress(30);
    try {
      const state = useSessionStore.getState();
      const canvas = await renderPhotoStripCanvas(state, {
        scale: state.exportSettings.pngScale,
        includeBackdrop: state.exportSettings.includeBackdropInPng,
      });
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (b) => (b ? resolve(b) : reject(new Error('Share image preparation failed.'))),
          'image/png',
          1
        );
      });
      const file = new File([blob], `moonlightbae-${state.sessionId}.png`, {
        type: 'image/png',
      });

      if (
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        (!navigator.canShare || navigator.canShare({ files: [file] }))
      ) {
        await navigator.share({
          title: 'My Moonlightbae Photo Strip',
          text: 'Created with Moonlightbae // Retro Y2K Photobooth',
          files: [file],
        });
        return 'shared';
      }

      triggerDownload(blob, `moonlightbae-${state.sessionId}.png`);
      return 'downloaded';
    } finally {
      setActiveTask('idle');
      setProgress(0);
    }
  }, []);

  return {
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
  };
}
