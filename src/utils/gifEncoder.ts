import { GIFEncoder, quantize, applyPalette } from 'gifenc';
import { PAPER_TONES } from '../templates/templates';
import type { PhotoboothSessionState } from '../types/photobooth';
import { renderFilteredPhotoToCanvas } from './canvasFilters';
import { loadImage } from './imageProcessing';

export async function generateSessionGif(
  session: PhotoboothSessionState,
  onProgress?: (percent: number) => void
): Promise<Blob> {
  const activePhotos = session.photos.filter(
    (p): p is NonNullable<typeof p> => Boolean(p?.dataUrl)
  );
  if (activePhotos.length === 0) {
    throw new Error('Capture or upload at least one photo before generating a GIF.');
  }

  const width = 480;
  const height = 600;
  const pad = 28;
  const headerH = 56;
  const footerH = 66;
  const photoW = width - pad * 2;
  const photoH = height - headerH - footerH;

  const paper = PAPER_TONES[session.paperTone];
  const gif = GIFEncoder();

  const frameCanvas = document.createElement('canvas');
  frameCanvas.width = width;
  frameCanvas.height = height;
  const ctx = frameCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Canvas 2D context unavailable for GIF encoding.');

  for (let i = 0; i < activePhotos.length; i++) {
    const photo = activePhotos[i];
    const img = await loadImage(photo.dataUrl);
    const filtered = renderFilteredPhotoToCanvas(
      img,
      photoW,
      photoH,
      photo.crop,
      session.selectedFilter,
      session.adjustments
    );

    ctx.fillStyle = paper.bg;
    ctx.fillRect(0, 0, width, height);

    ctx.strokeStyle = paper.border;
    ctx.lineWidth = 4;
    ctx.strokeRect(8, 8, width - 16, height - 16);

    ctx.fillStyle = paper.text;
    ctx.font = '700 18px "Pixelify Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`MOONLIGHTBAE // 0${i + 1}`, width / 2, 36);

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(pad, headerH, photoW, photoH, 4);
    ctx.clip();
    ctx.drawImage(filtered, pad, headerH, photoW, photoH);
    ctx.restore();

    ctx.strokeStyle = paper.border;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(pad, headerH, photoW, photoH, 4);
    ctx.stroke();

    ctx.fillStyle = paper.subtext;
    ctx.font = '700 13px "Space Mono", monospace';
    ctx.fillText(
      session.customCaption.trim() || 'MOONLIGHTBAE // 2004',
      width / 2,
      height - 32
    );

    const { data } = ctx.getImageData(0, 0, width, height);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);

    gif.writeFrame(index, width, height, {
      palette,
      delay: session.exportSettings.gifFrameDelayMs || 650,
    });

    onProgress?.(Math.round(((i + 1) / activePhotos.length) * 100));
  }

  gif.finish();
  const bytes = gif.bytes();
  return new Blob([bytes.buffer as ArrayBuffer], { type: 'image/gif' });
}
