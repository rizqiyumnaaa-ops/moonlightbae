import { loadImage } from './imageProcessing';

/**
 * Merges Host (left) and Guest (right) photos for a single LDR shot slot
 * into one crisp side-by-side composite image on HTML5 Canvas.
 */
export async function mergeLDRPairToDataUrl(
  hostUrl: string | undefined,
  guestUrl: string | undefined,
  hostLabel = 'HOST',
  guestLabel = 'GUEST'
): Promise<string | null> {
  if (!hostUrl && !guestUrl) return null;
  if (hostUrl && !guestUrl) return hostUrl;
  if (!hostUrl && guestUrl) return guestUrl;

  const [hostImg, guestImg] = await Promise.all([
    loadImage(hostUrl!),
    loadImage(guestUrl!),
  ]);

  const width = 1200;
  const height = 840;
  const halfW = width / 2;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return hostUrl!;

  const drawHalf = (img: HTMLImageElement, x: number, w: number, h: number) => {
    const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, 0, w, h);
    ctx.clip();
    ctx.drawImage(img, x + (w - dw) / 2, (h - dh) / 2, dw, dh);
    ctx.restore();
  };

  drawHalf(hostImg, 0, halfW, height);
  drawHalf(guestImg, halfW, halfW, height);

  // Clean Y2K Ink Black & Cloud White center divider
  ctx.fillStyle = '#25232B';
  ctx.fillRect(halfW - 4, 0, 8, height);
  ctx.fillStyle = '#FFF8F5';
  ctx.fillRect(halfW - 1.5, 0, 3, height);

  // Retro corner name badges
  ctx.font = '700 18px "Space Mono", monospace';
  ctx.fillStyle = '#F5C6D6';
  ctx.strokeStyle = '#25232B';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(18, height - 50, 170, 32, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#91C9E8';
  ctx.beginPath();
  ctx.roundRect(width - 188, height - 50, 170, 32, 4);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#25232B';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(hostLabel.slice(0, 12).toUpperCase(), 103, height - 34);
  ctx.fillText(guestLabel.slice(0, 12).toUpperCase(), width - 103, height - 34);

  return canvas.toDataURL('image/jpeg', 0.92);
}
