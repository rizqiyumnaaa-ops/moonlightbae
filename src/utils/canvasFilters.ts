import { FILM_FILTERS } from '../templates/filters';
import type { CropSettings, FilterId, PhotoAdjustments } from '../types/photobooth';
import { drawCroppedImage } from './imageProcessing';

const DEFAULT_ADJ: PhotoAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
};

/**
 * Renders a photo into an offscreen slot canvas with full HTML5 Canvas film filter processing
 * plus user Photo Adjustments (brightness, contrast, saturation, warmth).
 */
export function renderFilteredPhotoToCanvas(
  img: HTMLImageElement,
  width: number,
  height: number,
  crop: CropSettings,
  filterId: FilterId,
  adjustments: PhotoAdjustments = DEFAULT_ADJ
): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const filter = FILM_FILTERS[filterId] ?? FILM_FILTERS.original;

  const adjParts: string[] = [];
  if (adjustments.brightness !== 100) {
    adjParts.push(`brightness(${adjustments.brightness / 100})`);
  }
  if (adjustments.contrast !== 100) {
    adjParts.push(`contrast(${adjustments.contrast / 100})`);
  }
  if (adjustments.saturation !== 100) {
    adjParts.push(`saturate(${adjustments.saturation / 100})`);
  }

  const combinedFilter = [
    filter.cssFilter !== 'none' ? filter.cssFilter : '',
    ...adjParts,
  ]
    .filter(Boolean)
    .join(' ');

  ctx.save();
  if ('filter' in ctx && combinedFilter) {
    ctx.filter = combinedFilter;
  }
  drawCroppedImage(ctx, img, 0, 0, canvas.width, canvas.height, crop);
  ctx.restore();

  // Soft glow halation pass
  if (filter.glowAlpha && filter.glowAlpha > 0) {
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = Math.max(1, Math.round(canvas.width * 0.5));
    glowCanvas.height = Math.max(1, Math.round(canvas.height * 0.5));
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      gctx.filter = 'blur(8px) brightness(1.15)';
      gctx.drawImage(canvas, 0, 0, glowCanvas.width, glowCanvas.height);
      ctx.save();
      ctx.globalAlpha = filter.glowAlpha;
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(glowCanvas, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }
  }

  // Lifted shadows / matte fade
  if (filter.fadeBlack && filter.fadeBlack > 0) {
    ctx.save();
    ctx.globalAlpha = filter.fadeBlack;
    ctx.globalCompositeOperation = 'lighten';
    ctx.fillStyle = '#25232B';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // Color tint overlay
  if (filter.tintColor && filter.tintAlpha) {
    ctx.save();
    ctx.globalAlpha = filter.tintAlpha;
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = filter.tintColor;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // Combined warmth shift (filter + user slider)
  const totalWarmth = (filter.warmth ?? 0) + adjustments.warmth / 100;
  if (Math.abs(totalWarmth) > 0.01) {
    ctx.save();
    ctx.globalAlpha = Math.min(0.28, Math.abs(totalWarmth) * 0.18);
    ctx.fillStyle = totalWarmth > 0 ? '#F3D477' : '#91C9E8';
    ctx.globalCompositeOperation = 'overlay';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.restore();
  }

  // Deterministic film grain for retro/vintage filters
  if (filter.grainAmount && filter.grainAmount > 0) {
    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const data = imageData.data;
    const amt = filter.grainAmount;
    for (let i = 0; i < data.length; i += 4) {
      const noise = (((i * 2654435761) % 255) / 255 - 0.5) * amt * 2;
      data[i] = Math.min(255, Math.max(0, data[i] + noise));
      data[i + 1] = Math.min(255, Math.max(0, data[i + 1] + noise));
      data[i + 2] = Math.min(255, Math.max(0, data[i + 2] + noise));
    }
    ctx.putImageData(imageData, 0, 0);
  }

  // Edge vignette
  if (filter.vignetteAlpha && filter.vignetteAlpha > 0) {
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = Math.hypot(cx, cy);
    const grad = ctx.createRadialGradient(cx, cy, r * 0.45, cx, cy, r);
    grad.addColorStop(0, 'rgba(37, 35, 43, 0)');
    grad.addColorStop(1, `rgba(37, 35, 43, ${filter.vignetteAlpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  return canvas;
}
