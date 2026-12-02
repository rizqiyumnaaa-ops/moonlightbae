import { FILM_FILTERS } from '../templates/filters';
import type { CropSettings, FilterId, PhotoAdjustments } from '../types/photobooth';
import { drawCroppedImage } from './imageProcessing';

const DEFAULT_ADJ: PhotoAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
};

interface ParsedCssFilter {
  brightness: number;
  contrast: number;
  saturate: number;
  sepia: number;
  grayscale: number;
  hueRotateDeg: number;
}

function parseCssFilter(cssFilter: string, adjustments: PhotoAdjustments): ParsedCssFilter {
  const result: ParsedCssFilter = {
    brightness: adjustments.brightness / 100,
    contrast: adjustments.contrast / 100,
    saturate: adjustments.saturation / 100,
    sepia: 0,
    grayscale: 0,
    hueRotateDeg: 0,
  };

  if (!cssFilter || cssFilter === 'none') return result;

  const num = (re: RegExp, fallback: number) => {
    const match = cssFilter.match(re);
    if (!match) return fallback;
    const parsed = Number.parseFloat(match[1]);
    return Number.isFinite(parsed) ? parsed : fallback;
  };

  result.brightness *= num(/brightness\(([-\d.]+)\)/i, 1);
  result.contrast *= num(/contrast\(([-\d.]+)\)/i, 1);
  result.saturate *= num(/saturate\(([-\d.]+)\)/i, 1);
  result.sepia = Math.min(1, Math.max(0, num(/sepia\(([-\d.]+)\)/i, 0)));
  result.grayscale = Math.min(1, Math.max(0, num(/grayscale\(([-\d.]+)\)/i, 0)));
  result.hueRotateDeg = num(/hue-rotate\(([-\d.]+)deg\)/i, 0);

  return result;
}

function applyPixelFilterAndGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  parsed: ParsedCssFilter,
  grainAmount: number
): boolean {
  try {
    const imageData = ctx.getImageData(0, 0, width, height);
    const data = imageData.data;
    const { brightness, contrast, saturate, sepia, grayscale, hueRotateDeg } = parsed;

    const hasHue = Math.abs(hueRotateDeg) > 0.01;
    const rad = (hueRotateDeg * Math.PI) / 180;
    const cosA = Math.cos(rad);
    const sinA = Math.sin(rad);

    // Precompute W3C hue-rotation matrix when needed
    const h00 = 0.213 + cosA * 0.787 - sinA * 0.213;
    const h01 = 0.715 - cosA * 0.715 - sinA * 0.715;
    const h02 = 0.072 - cosA * 0.072 + sinA * 0.928;
    const h10 = 0.213 - cosA * 0.213 + sinA * 0.143;
    const h11 = 0.715 + cosA * 0.285 + sinA * 0.14;
    const h12 = 0.072 - cosA * 0.072 - sinA * 0.283;
    const h20 = 0.213 - cosA * 0.213 - sinA * 0.787;
    const h21 = 0.715 - cosA * 0.715 + sinA * 0.715;
    const h22 = 0.072 + cosA * 0.928 + sinA * 0.072;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      if (brightness !== 1) {
        r *= brightness;
        g *= brightness;
        b *= brightness;
      }

      if (contrast !== 1) {
        r = (r - 128) * contrast + 128;
        g = (g - 128) * contrast + 128;
        b = (b - 128) * contrast + 128;
      }

      if (saturate !== 1) {
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = lum + (r - lum) * saturate;
        g = lum + (g - lum) * saturate;
        b = lum + (b - lum) * saturate;
      }

      if (sepia > 0) {
        const sr = r * 0.393 + g * 0.769 + b * 0.189;
        const sg = r * 0.349 + g * 0.686 + b * 0.168;
        const sb = r * 0.272 + g * 0.534 + b * 0.131;
        r = r + (sr - r) * sepia;
        g = g + (sg - g) * sepia;
        b = b + (sb - b) * sepia;
      }

      if (grayscale > 0) {
        const gray = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        r = r + (gray - r) * grayscale;
        g = g + (gray - g) * grayscale;
        b = b + (gray - b) * grayscale;
      }

      if (hasHue) {
        const nr = r * h00 + g * h01 + b * h02;
        const ng = r * h10 + g * h11 + b * h12;
        const nb = r * h20 + g * h21 + b * h22;
        r = nr;
        g = ng;
        b = nb;
      }

      if (grainAmount > 0) {
        const noise = (((i * 2654435761) % 255) / 255 - 0.5) * grainAmount * 2;
        r += noise;
        g += noise;
        b += noise;
      }

      data[i] = r < 0 ? 0 : r > 255 ? 255 : r;
      data[i + 1] = g < 0 ? 0 : g > 255 ? 255 : g;
      data[i + 2] = b < 0 ? 0 : b > 255 ? 255 : b;
    }

    ctx.putImageData(imageData, 0, 0);
    return true;
  } catch {
    return false;
  }
}

/**
 * Renders a photo into an offscreen slot canvas with cross-browser HTML5 Canvas film filter processing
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
  const ctx = canvas.getContext('2d', { willReadFrequently: true }) || canvas.getContext('2d');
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

  const parsed = parseCssFilter(filter.cssFilter, adjustments);
  const grainAmount = filter.grainAmount ?? 0;
  const needsPixelTransform =
    parsed.brightness !== 1 ||
    parsed.contrast !== 1 ||
    parsed.saturate !== 1 ||
    parsed.sepia > 0 ||
    parsed.grayscale > 0 ||
    Math.abs(parsed.hueRotateDeg) > 0.01 ||
    grainAmount > 0;

  // Draw crisp source photo first; apply deterministic pixel pipeline with ctx.filter fallback
  drawCroppedImage(ctx, img, 0, 0, canvas.width, canvas.height, crop);

  if (needsPixelTransform) {
    const applied = applyPixelFilterAndGrain(
      ctx,
      canvas.width,
      canvas.height,
      parsed,
      grainAmount
    );
    if (!applied && 'filter' in ctx && combinedFilter) {
      ctx.save();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.filter = combinedFilter;
      drawCroppedImage(ctx, img, 0, 0, canvas.width, canvas.height, crop);
      ctx.restore();
    }
  }

  // Soft glow halation pass (works even when ctx.filter blur is unsupported)
  if (filter.glowAlpha && filter.glowAlpha > 0) {
    const glowCanvas = document.createElement('canvas');
    glowCanvas.width = Math.max(1, Math.round(canvas.width * 0.18));
    glowCanvas.height = Math.max(1, Math.round(canvas.height * 0.18));
    const gctx = glowCanvas.getContext('2d');
    if (gctx) {
      if ('filter' in gctx) {
        gctx.filter = 'blur(4px) brightness(1.12)';
      }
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
