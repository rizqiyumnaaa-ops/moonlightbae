import { PAPER_TONES } from '../templates/templates';
import type { PhotoboothSessionState } from '../types/photobooth';
import { renderFilteredPhotoToCanvas } from './canvasFilters';
import { loadImage } from './imageProcessing';
import { renderPhotoStripCanvas } from './stripRenderer';

export interface VideoExportResult {
  blob: Blob;
  mimeType: string;
  extension: 'webm' | 'mp4';
}

function getSupportedVideoMime(): { mimeType: string; extension: 'webm' | 'mp4' } {
  if (typeof MediaRecorder === 'undefined') {
    throw new Error('Video recording is not supported in this browser.');
  }
  const candidates: Array<{ mimeType: string; extension: 'webm' | 'mp4' }> = [
    { mimeType: 'video/mp4;codecs=avc1', extension: 'mp4' },
    { mimeType: 'video/mp4', extension: 'mp4' },
    { mimeType: 'video/webm;codecs=vp9', extension: 'webm' },
    { mimeType: 'video/webm;codecs=vp8', extension: 'webm' },
    { mimeType: 'video/webm', extension: 'webm' },
  ];
  for (const c of candidates) {
    if (MediaRecorder.isTypeSupported(c.mimeType)) {
      return c;
    }
  }
  return { mimeType: 'video/webm', extension: 'webm' };
}

export async function generateSessionVideo(
  session: PhotoboothSessionState,
  onProgress?: (percent: number) => void
): Promise<VideoExportResult> {
  const activePhotos = session.photos.filter(
    (p): p is NonNullable<typeof p> => Boolean(p?.dataUrl)
  );
  if (activePhotos.length === 0) {
    throw new Error('Capture or upload at least one photo before generating a video.');
  }

  const { mimeType, extension } = getSupportedVideoMime();
  const width = 720;
  const height = 960;
  const pad = 48;
  const photoW = width - pad * 2;
  const photoH = 680;
  const photoY = 120;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const paper = PAPER_TONES[session.paperTone];

  // Pre-render filtered photo frames & final strip preview
  const photoFrames: HTMLCanvasElement[] = [];
  for (const photo of activePhotos) {
    const img = await loadImage(photo.dataUrl);
    photoFrames.push(
      renderFilteredPhotoToCanvas(
        img,
        photoW,
        photoH,
        photo.crop,
        session.selectedFilter,
        session.adjustments
      )
    );
  }
  const stripCanvas = await renderPhotoStripCanvas(session, {
    scale: 1,
    includeBackdrop: false,
  });

  if (typeof canvas.captureStream !== 'function') {
    throw new Error('Canvas video capture is not supported in this browser.');
  }

  const stream = canvas.captureStream(30);
  const recorder = new MediaRecorder(stream, { mimeType });
  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data.size > 0) chunks.push(ev.data);
  };

  const stopTracks = () => {
    stream.getTracks().forEach((t) => t.stop());
  };

  const perPhotoMs = session.exportSettings.videoDurationPerPhotoMs || 1400;
  const transitionMs = 400;
  const finalStripMs = 1800;
  const totalMs = photoFrames.length * perPhotoMs + finalStripMs;

  return new Promise<VideoExportResult>((resolve, reject) => {
    recorder.onerror = () => {
      stopTracks();
      reject(new Error('MediaRecorder failed during video export.'));
    };
    recorder.onstop = () => {
      stopTracks();
      const blob = new Blob(chunks, { type: mimeType });
      resolve({ blob, mimeType, extension });
    };

    recorder.start(100);
    const startTime = performance.now();

    const drawLoop = (now: number) => {
      const elapsed = now - startTime;
      const pct = Math.min(99, Math.round((elapsed / totalMs) * 100));
      onProgress?.(pct);

      // Base frame
      ctx.fillStyle = paper.bg;
      ctx.fillRect(0, 0, width, height);
      ctx.strokeStyle = paper.border;
      ctx.lineWidth = 6;
      ctx.strokeRect(16, 16, width - 32, height - 32);

      // Header
      ctx.fillStyle = paper.text;
      ctx.font = '700 28px "Pixelify Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('MOONLIGHTBAE // REEL', width / 2, 72);

      if (elapsed < photoFrames.length * perPhotoMs) {
        const idx = Math.floor(elapsed / perPhotoMs);
        const localT = elapsed - idx * perPhotoMs;
        const curr = photoFrames[idx];
        const next = photoFrames[idx + 1];

        // Subtle zoom-in Ken Burns motion
        const zoom = 1 + (localT / perPhotoMs) * 0.04;

        const drawFrameScaled = (src: HTMLCanvasElement, alpha: number, z: number) => {
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.beginPath();
          ctx.roundRect(pad, photoY, photoW, photoH, 20);
          ctx.clip();
          const zw = photoW * z;
          const zh = photoH * z;
          ctx.drawImage(
            src,
            pad - (zw - photoW) / 2,
            photoY - (zh - photoH) / 2,
            zw,
            zh
          );
          ctx.restore();
        };

        if (next && localT > perPhotoMs - transitionMs) {
          const blend = (localT - (perPhotoMs - transitionMs)) / transitionMs;
          drawFrameScaled(curr, 1 - blend, zoom);
          drawFrameScaled(next, blend, 1);
        } else {
          drawFrameScaled(curr, 1, zoom);
        }

        ctx.fillStyle = paper.subtext;
        ctx.font = '700 18px "Space Mono", monospace';
        ctx.fillText(`SHOT 0${idx + 1} / 0${photoFrames.length}`, width / 2, 855);
      } else {
        // Final strip showcase reveal
        const stripRatio = stripCanvas.width / stripCanvas.height;
        const drawH = 730;
        const drawW = drawH * stripRatio;
        ctx.save();
        ctx.shadowColor = 'rgba(59,42,34,0.35)';
        ctx.shadowBlur = 24;
        ctx.drawImage(
          stripCanvas,
          (width - drawW) / 2,
          105,
          drawW,
          drawH
        );
        ctx.restore();

        ctx.fillStyle = paper.text;
        ctx.font = '700 18px "Space Mono", monospace';
        ctx.fillText(
          session.customCaption.trim() || 'FINAL PHOTO STRIP',
          width / 2,
          878
        );
      }

      if (elapsed < totalMs) {
        requestAnimationFrame(drawLoop);
      } else {
        onProgress?.(100);
        recorder.stop();
      }
    };

    requestAnimationFrame(drawLoop);
  });
}
