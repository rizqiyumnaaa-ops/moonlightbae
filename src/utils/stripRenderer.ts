import { BACKDROPS } from '../templates/backdrops';
import { SIDE_BUDDIES, STICKERS } from '../templates/stickers';
import { PAPER_TONES, TEMPLATES } from '../templates/templates';
import type { PhotoboothSessionState, TemplateConfig } from '../types/photobooth';
import { renderFilteredPhotoToCanvas } from './canvasFilters';
import { loadImage } from './imageProcessing';

const stickerCache = new Map<string, HTMLImageElement>();

async function loadCachedStickerImage(src: string): Promise<HTMLImageElement> {
  const cached = stickerCache.get(src);
  if (cached && cached.complete && cached.naturalWidth > 0) {
    return cached;
  }
  const img = await loadImage(src);
  stickerCache.set(src, img);
  return img;
}

export interface StripLayoutMetrics {
  stripWidth: number;
  stripHeight: number;
  canvasWidth: number;
  canvasHeight: number;
  stripOffsetX: number;
  stripOffsetY: number;
  slotRects: Array<{ x: number; y: number; width: number; height: number }>;
  paddingTop: number;
  paddingBottom: number;
  paddingX: number;
  slotGap: number;
  slotRadius: number;
  borderWidth: number;
}

export function formatStampDate(
  date: Date,
  format: PhotoboothSessionState['dateFormat']
): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const months = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  if (format === 'MM/DD/YY') {
    return `${mm}/${dd}/${String(yyyy).slice(-2)}`;
  }
  if (format === 'DD MMM YYYY') {
    return `${dd} ${months[date.getMonth()]} ${yyyy}`;
  }
  return `${yyyy}.${mm}.${dd}`;
}

export function computeStripLayout(
  session: PhotoboothSessionState,
  includeBackdropPad = false
): StripLayoutMetrics {
  const tpl: TemplateConfig = TEMPLATES[session.selectedTemplate];
  const baseDim = tpl.dimensions[session.shotCount];
  const isCustom = session.selectedTemplate === 'custom-frame';

  const paddingTop = isCustom ? session.customFrame.paddingTop : tpl.paddingTop;
  const paddingBottom = isCustom ? session.customFrame.paddingBottom : tpl.paddingBottom;
  const paddingX = isCustom ? session.customFrame.paddingX : tpl.paddingX;
  const slotGap = isCustom ? session.customFrame.slotGap : tpl.slotGap;
  const slotRadius = isCustom ? session.customFrame.slotRadius : tpl.slotRadius;
  const borderWidth = isCustom ? session.customFrame.borderWidth : tpl.borderWidth;

  const stripWidth = baseDim.width;
  const stripHeight = baseDim.height;

  const totalSlotHeight =
    stripHeight - paddingTop - paddingBottom - slotGap * (session.shotCount - 1);
  const slotHeight = Math.floor(totalSlotHeight / session.shotCount);
  const slotWidth = stripWidth - paddingX * 2;

  const outerPadX = includeBackdropPad ? 110 : 0;
  const outerPadY = includeBackdropPad ? 90 : 0;

  const slotRects = Array.from({ length: session.shotCount }, (_, idx) => ({
    x: outerPadX + paddingX,
    y: outerPadY + paddingTop + idx * (slotHeight + slotGap),
    width: slotWidth,
    height: slotHeight,
  }));

  return {
    stripWidth,
    stripHeight,
    canvasWidth: stripWidth + outerPadX * 2,
    canvasHeight: stripHeight + outerPadY * 2,
    stripOffsetX: outerPadX,
    stripOffsetY: outerPadY,
    slotRects,
    paddingTop,
    paddingBottom,
    paddingX,
    slotGap,
    slotRadius,
    borderWidth,
  };
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  fill: string,
  stroke?: string
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(0, -radius);
  ctx.lineTo(radius * 0.25, -radius * 0.25);
  ctx.lineTo(radius, 0);
  ctx.lineTo(radius * 0.25, radius * 0.25);
  ctx.lineTo(0, radius);
  ctx.lineTo(-radius * 0.25, radius * 0.25);
  ctx.lineTo(-radius, 0);
  ctx.lineTo(-radius * 0.25, -radius * 0.25);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.restore();
}

export async function renderPhotoStripCanvas(
  session: PhotoboothSessionState,
  options?: { scale?: number; includeBackdrop?: boolean }
): Promise<HTMLCanvasElement> {
  const scale = options?.scale ?? session.exportSettings.pngScale ?? 1;
  const includeBackdrop =
    options?.includeBackdrop ?? session.exportSettings.includeBackdropInPng;

  const layout = computeStripLayout(session, includeBackdrop);
  const tpl = TEMPLATES[session.selectedTemplate];
  const paper = PAPER_TONES[session.paperTone];
  const borderColor =
    session.selectedTemplate === 'custom-frame'
      ? session.customFrame.customBorderColor
      : paper.border;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(layout.canvasWidth * scale);
  canvas.height = Math.round(layout.canvasHeight * scale);
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Could not initialize 2D Canvas for rendering.');

  ctx.save();
  ctx.scale(scale, scale);

  // 1. Optional Studio Backdrop behind strip
  if (includeBackdrop) {
    if (session.backdrop === 'custom-upload' && session.customBackdropUrl) {
      try {
        const bgImg = await loadImage(session.customBackdropUrl);
        const bgScale = Math.max(
          layout.canvasWidth / bgImg.naturalWidth,
          layout.canvasHeight / bgImg.naturalHeight
        );
        const bw = bgImg.naturalWidth * bgScale;
        const bh = bgImg.naturalHeight * bgScale;
        ctx.drawImage(
          bgImg,
          (layout.canvasWidth - bw) / 2,
          (layout.canvasHeight - bh) / 2,
          bw,
          bh
        );
      } catch {
        BACKDROPS['cream-studio'].drawCanvas(ctx, layout.canvasWidth, layout.canvasHeight);
      }
    } else {
      BACKDROPS[session.backdrop].drawCanvas(ctx, layout.canvasWidth, layout.canvasHeight);
    }

    // Hard offset Y2K shadow beneath strip card
    ctx.save();
    ctx.fillStyle = '#25232B';
    ctx.fillRect(
      layout.stripOffsetX + 12,
      layout.stripOffsetY + 12,
      layout.stripWidth,
      layout.stripHeight
    );
    ctx.restore();
  }

  // 2. Strip Base Paper Surface
  const sx = layout.stripOffsetX;
  const sy = layout.stripOffsetY;
  const sw = layout.stripWidth;
  const sh = layout.stripHeight;

  ctx.fillStyle = paper.bg;
  ctx.fillRect(sx, sy, sw, sh);

  // Template surface embellishments
  if (tpl.decorStyle === 'chrome') {
    ctx.save();
    ctx.fillStyle = '#91C9E8';
    ctx.fillRect(sx, sy, sw, 42);
    ctx.strokeStyle = '#25232B';
    ctx.lineWidth = 2;
    ctx.strokeRect(sx, sy, sw, 42);
    ctx.restore();
  } else if (tpl.decorStyle === 'coffee') {
    ctx.save();
    ctx.fillStyle = 'rgba(189, 167, 220, 0.2)';
    for (let x = sx + 24; x < sx + sw; x += 40) {
      ctx.fillRect(x, sy + 14, 10, 10);
      ctx.fillRect(x, sy + sh - 28, 10, 10);
    }
    ctx.restore();
  }

  // 3. Outer Border & Template Frame Accents
  if (session.showFrameDecorations && layout.borderWidth > 0) {
    ctx.save();
    ctx.strokeStyle = borderColor;
    ctx.lineWidth = layout.borderWidth;
    ctx.strokeRect(
      sx + layout.borderWidth / 2 + 8,
      sy + layout.borderWidth / 2 + 8,
      sw - layout.borderWidth - 16,
      sh - layout.borderWidth - 16
    );
    if (tpl.decorStyle === 'classic') {
      ctx.lineWidth = 1.5;
      ctx.strokeRect(sx + 18, sy + 18, sw - 36, sh - 36);
    }
    ctx.restore();
  }

  // 35mm Retro Film Sprocket Holes
  if (tpl.decorStyle === 'film' && session.showFrameDecorations) {
    ctx.save();
    ctx.fillStyle =
      paper.id === 'black' || paper.id === 'espresso' ? '#FFF8F5' : '#25232B';
    for (let y = sy + 30; y < sy + sh - 30; y += 44) {
      ctx.beginPath();
      ctx.roundRect(sx + 16, y, 22, 16, 2);
      ctx.roundRect(sx + sw - 38, y, 22, 16, 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 4. Header Typography on Strip
  ctx.save();
  ctx.fillStyle = paper.text;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const headerY = sy + layout.paddingTop * 0.56;

  if (tpl.decorStyle === 'chrome') {
    ctx.fillStyle = '#F5C6D6';
    ctx.beginPath();
    ctx.roundRect(sx + sw * 0.14, headerY - 17, sw * 0.72, 34, 4);
    ctx.fill();
    ctx.strokeStyle = '#25232B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = '#25232B';
    ctx.font = '700 18px "Pixelify Sans", "Space Mono", monospace';
    ctx.fillText(tpl.headerText, sx + sw / 2, headerY + 1);
  } else if (tpl.decorStyle === 'digital') {
    ctx.font = '700 20px "VT323", "Space Mono", monospace';
    ctx.fillStyle = paper.text;
    ctx.fillText(tpl.headerText, sx + sw / 2, headerY);
  } else if (tpl.decorStyle === 'editorial') {
    ctx.font = '700 14px "Space Mono", monospace';
    ctx.fillStyle = paper.subtext;
    ctx.fillText(tpl.headerText, sx + sw / 2, headerY);
  } else {
    ctx.font = '700 21px "Pixelify Sans", sans-serif';
    ctx.fillText(tpl.headerText, sx + sw / 2, headerY);
  }
  ctx.restore();

  // 5. Render Photo Slots with Filter, Adjustments & Crop
  for (let i = 0; i < session.shotCount; i++) {
    const rect = layout.slotRects[i];
    const photo = session.photos[i];

    if (tpl.decorStyle === 'polaroid') {
      ctx.save();
      ctx.fillStyle = '#FFF8F5';
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = 2;
      ctx.fillRect(rect.x - 8, rect.y - 8, rect.width + 16, rect.height + 24);
      ctx.strokeRect(rect.x - 8, rect.y - 8, rect.width + 16, rect.height + 24);
      ctx.restore();
    }

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, layout.slotRadius);
    ctx.clip();

    if (photo?.dataUrl) {
      try {
        const img = await loadImage(photo.dataUrl);
        const filteredCanvas = renderFilteredPhotoToCanvas(
          img,
          rect.width,
          rect.height,
          photo.crop,
          session.selectedFilter,
          session.adjustments
        );
        ctx.drawImage(filteredCanvas, rect.x, rect.y, rect.width, rect.height);
      } catch {
        ctx.fillStyle = '#F9DDE5';
        ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      }
    } else {
      ctx.fillStyle =
        paper.id === 'black' || paper.id === 'espresso' ? '#33303B' : '#F9DDE5';
      ctx.fillRect(rect.x, rect.y, rect.width, rect.height);
      ctx.fillStyle = paper.subtext;
      ctx.font = '700 22px "VT323", "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`FRAME 0${i + 1}`, rect.x + rect.width / 2, rect.y + rect.height / 2);
    }

    if (tpl.decorStyle === 'digital' && session.showFrameDecorations) {
      const m = 14;
      const b = 22;
      ctx.strokeStyle = '#F3D477';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(rect.x + m, rect.y + m + b);
      ctx.lineTo(rect.x + m, rect.y + m);
      ctx.lineTo(rect.x + m + b, rect.y + m);
      ctx.moveTo(rect.x + rect.width - m - b, rect.y + m);
      ctx.lineTo(rect.x + rect.width - m, rect.y + m);
      ctx.lineTo(rect.x + rect.width - m, rect.y + m + b);
      ctx.moveTo(rect.x + m, rect.y + rect.height - m - b);
      ctx.lineTo(rect.x + m, rect.y + rect.height - m);
      ctx.lineTo(rect.x + m + b, rect.y + rect.height - m);
      ctx.moveTo(rect.x + rect.width - m - b, rect.y + rect.height - m);
      ctx.lineTo(rect.x + rect.width - m, rect.y + rect.height - m);
      ctx.lineTo(rect.x + rect.width - m, rect.y + rect.height - m - b);
      ctx.stroke();

      ctx.fillStyle = '#FFF8F5';
      ctx.font = '700 16px "VT323", monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`0${i + 1}`, rect.x + 22, rect.y + 30);
    }

    ctx.restore();

    // Slot border
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(rect.x, rect.y, rect.width, rect.height, layout.slotRadius);
    ctx.strokeStyle = '#25232B';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();

    if (tpl.decorStyle === 'film') {
      ctx.save();
      ctx.fillStyle = '#F3D477';
      ctx.font = '700 13px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`0${i + 1}A`, sx + sw - 26, rect.y + rect.height / 2);
      ctx.restore();
    }
  }

  // 6. Star Decorations
  if (session.showStarDecorations) {
    drawFourPointStar(ctx, sx + 44, sy + 46, 13, '#F3D477', '#25232B');
    drawFourPointStar(ctx, sx + sw - 44, sy + 46, 11, '#79C9C8', '#25232B');
    drawFourPointStar(ctx, sx + 46, sy + sh - 52, 11, '#F5C6D6', '#25232B');
    drawFourPointStar(ctx, sx + sw - 46, sy + sh - 52, 14, '#F3D477', '#25232B');
  }

  // 7. Footer Caption & Date Stamp
  const footerBaseY = sy + sh - layout.paddingBottom * 0.56;
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const captionText = session.customCaption.trim() || tpl.footerDefault;
  const maxFooterWidth = sw - 48;
  ctx.fillStyle = paper.text;
  ctx.font = '700 22px "Pixelify Sans", sans-serif';
  ctx.fillText(
    captionText,
    sx + sw / 2,
    footerBaseY - (session.showDateStamp ? 14 : 0),
    maxFooterWidth
  );

  if (session.showDateStamp) {
    ctx.fillStyle = paper.subtext;
    ctx.font = '700 14px "Space Mono", monospace';
    ctx.fillText(
      `${formatStampDate(new Date(), session.dateFormat)} // MOONLIGHTBAE`,
      sx + sw / 2,
      footerBaseY + 18,
      maxFooterWidth
    );
  }
  ctx.restore();

  // 8. Stickers placed on Strip
  for (const item of session.stickers) {
    const stickerDef = STICKERS.find((s) => s.id === item.stickerId);
    if (!stickerDef) continue;
    ctx.save();
    ctx.translate(sx + item.x * sw, sy + item.y * sh);
    ctx.rotate((item.rotation * Math.PI) / 180);
    if (stickerDef.imageUrl) {
      try {
        const stickerImg = await loadCachedStickerImage(stickerDef.imageUrl);
        const maxDim = 96 * item.scale;
        const nw = Math.max(1, stickerImg.naturalWidth || maxDim);
        const nh = Math.max(1, stickerImg.naturalHeight || maxDim);
        const scaleFit = maxDim / Math.max(nw, nh);
        const drawW = nw * scaleFit;
        const drawH = nh * scaleFit;
        ctx.drawImage(stickerImg, -drawW / 2, -drawH / 2, drawW, drawH);
      } catch {
        // Ignore broken sticker image
      }
    } else {
      stickerDef.draw(ctx, 72 * item.scale);
    }
    ctx.restore();
  }

  // 9. Custom Text Layers
  for (const layer of session.textLayers) {
    if (!layer.text.trim()) continue;
    ctx.save();
    ctx.translate(sx + layer.x * sw, sy + layer.y * sh);
    ctx.rotate((layer.rotation * Math.PI) / 180);
    const fontMap = {
      display: '"Pixelify Sans", sans-serif',
      pixel: '"VT323", monospace',
      mono: '"Space Mono", monospace',
      sans: '"Inter", Arial, sans-serif',
    };
    ctx.font = `700 ${layer.fontSize}px ${fontMap[layer.fontFamily]}`;
    ctx.fillStyle = layer.color;
    ctx.textAlign = layer.align || 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(layer.text, 0, 0, sw - 40);
    ctx.restore();
  }

  // 10. Side Buddy Decoration
  if (session.sideBuddy.enabled) {
    const buddySize = 118 * session.sideBuddy.scale;
    const bx =
      session.sideBuddy.side === 'left'
        ? sx + 22 + session.sideBuddy.offsetX
        : sx + sw - 22 + session.sideBuddy.offsetX;
    const by = sy + session.sideBuddy.offsetY * sh;

    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate((session.sideBuddy.rotation * Math.PI) / 180);

    if (session.sideBuddy.buddyId === 'custom' && session.sideBuddy.customImageUrl) {
      try {
        const buddyImg = await loadImage(session.sideBuddy.customImageUrl);
        ctx.beginPath();
        ctx.arc(0, 0, buddySize * 0.45, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(buddyImg, -buddySize / 2, -buddySize / 2, buddySize, buddySize);
      } catch {
        // Ignore broken custom buddy image
      }
    } else {
      const preset = SIDE_BUDDIES.find((b) => b.id === session.sideBuddy.buddyId);
      preset?.draw(ctx, buddySize);
    }
    ctx.restore();
  }

  ctx.restore();
  return canvas;
}
