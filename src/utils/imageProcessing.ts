import type { CropSettings } from '../types/photobooth';

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!src.startsWith('data:') && !src.startsWith('blob:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load image resource.'));
    img.src = src;
  });
}

export interface CoverDrawRect {
  drawWidth: number;
  drawHeight: number;
  drawX: number;
  drawY: number;
}

/**
 * Calculates non-distorted object-fit: cover placement with crop zoom & normalized pan offsets.
 */
export function calculateCoverRect(
  sourceWidth: number,
  sourceHeight: number,
  targetWidth: number,
  targetHeight: number,
  crop: CropSettings
): CoverDrawRect {
  const safeSrcW = Math.max(1, sourceWidth);
  const safeSrcH = Math.max(1, sourceHeight);
  const rotated90 = Math.abs(crop.rotation % 180) === 90;
  const effW = rotated90 ? safeSrcH : safeSrcW;
  const effH = rotated90 ? safeSrcW : safeSrcH;

  const baseScale = Math.max(targetWidth / effW, targetHeight / effH);
  const zoom = Math.max(1, Math.min(3, crop.zoom || 1));
  const scale = baseScale * zoom;

  const drawWidth = safeSrcW * scale;
  const drawHeight = safeSrcH * scale;
  const effDrawW = effW * scale;
  const effDrawH = effH * scale;

  const maxPanX = Math.max(0, (effDrawW - targetWidth) / 2);
  const maxPanY = Math.max(0, (effDrawH - targetHeight) / 2);

  const clampedX = Math.max(-1, Math.min(1, crop.offsetX || 0));
  const clampedY = Math.max(-1, Math.min(1, crop.offsetY || 0));

  const drawX = clampedX * maxPanX;
  const drawY = clampedY * maxPanY;

  return {
    drawWidth,
    drawHeight,
    drawX,
    drawY,
  };
}

export function drawCroppedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  width: number,
  height: number,
  crop: CropSettings
): void {
  const { drawWidth, drawHeight, drawX, drawY } = calculateCoverRect(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    width,
    height,
    crop
  );

  ctx.save();
  ctx.translate(x + width / 2 + drawX, y + height / 2 + drawY);
  if (crop.rotation) {
    ctx.rotate((crop.rotation * Math.PI) / 180);
  }
  ctx.drawImage(img, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();
}

export function createThumbnailDataUrl(
  video: HTMLVideoElement,
  mirrored: boolean,
  maxWidth = 1440
): string {
  const vw = video.videoWidth || 1280;
  const vh = video.videoHeight || 720;
  const scale = vw > maxWidth ? maxWidth / vw : 1;
  const cw = Math.round(vw * scale);
  const ch = Math.round(vh * scale);

  const canvas = document.createElement('canvas');
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  ctx.save();
  if (mirrored) {
    ctx.translate(cw, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(video, 0, 0, cw, ch);
  ctx.restore();

  return canvas.toDataURL('image/jpeg', 0.94);
}
