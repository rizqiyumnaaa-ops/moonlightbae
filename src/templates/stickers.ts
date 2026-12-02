export interface StickerDefinition {
  id: string;
  name: string;
  category: 'y2k' | 'pixel' | 'retro' | 'cute';
  imageUrl?: string;
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
  previewPath: string;
}

const makeSvgDataUri = (svg: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;

const noopDraw = () => undefined;

export const STICKERS: StickerDefinition[] = [
  {
    id: 'custom-omg',
    name: 'OMG!?',
    category: 'y2k',
    imageUrl: '/sticker/1.webp',
    previewPath: '/sticker/1.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-cursor',
    name: 'Pixel Pointer',
    category: 'pixel',
    imageUrl: '/sticker/2.webp',
    previewPath: '/sticker/2.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-no-bad-vibes',
    name: 'No Bad Vibes',
    category: 'cute',
    imageUrl: '/sticker/3.webp',
    previewPath: '/sticker/3.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-sparkles',
    name: 'Pink Sparkles',
    category: 'y2k',
    imageUrl: '/sticker/4.webp',
    previewPath: '/sticker/4.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-good-vibes',
    name: 'Good Vibes',
    category: 'y2k',
    imageUrl: '/sticker/5.webp',
    previewPath: '/sticker/5.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-heart-layers',
    name: 'Retro Heart',
    category: 'cute',
    imageUrl: '/sticker/6.webp',
    previewPath: '/sticker/6.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-butterfly',
    name: 'Y2K Butterfly',
    category: 'y2k',
    imageUrl: '/sticker/7.webp',
    previewPath: '/sticker/7.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-silver-bow',
    name: 'Silver Bow',
    category: 'cute',
    imageUrl: '/sticker/8.webp',
    previewPath: '/sticker/8.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-cool',
    name: 'COOL',
    category: 'retro',
    imageUrl: '/sticker/9.webp',
    previewPath: '/sticker/9.webp',
    draw: noopDraw,
  },
  {
    id: 'custom-smile',
    name: 'SMILE',
    category: 'y2k',
    imageUrl: '/sticker/10.webp',
    previewPath: '/sticker/10.webp',
    draw: noopDraw,
  },
  {
    id: 'y2k-star',
    name: 'Butter Star',
    category: 'y2k',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 4L39 25L60 32L39 39L32 60L25 39L4 32L25 25Z" fill="#F3D477" stroke="#25232B" stroke-width="3.5"/></svg>`
    ),
    draw: (ctx, size) => {
      const r = size / 2;
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.9);
      ctx.lineTo(r * 0.24, -r * 0.24);
      ctx.lineTo(r * 0.9, 0);
      ctx.lineTo(r * 0.24, r * 0.24);
      ctx.lineTo(0, r * 0.9);
      ctx.lineTo(-r * 0.24, r * 0.24);
      ctx.lineTo(-r * 0.9, 0);
      ctx.lineTo(-r * 0.24, -r * 0.24);
      ctx.closePath();
      ctx.fillStyle = '#F3D477';
      ctx.fill();
      ctx.lineWidth = Math.max(2.5, size * 0.05);
      ctx.strokeStyle = '#25232B';
      ctx.stroke();
    },
  },
  {
    id: 'orbit-ring',
    name: 'Cyber Orbit',
    category: 'y2k',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="32" rx="26" ry="11" transform="rotate(-22 32 32)" fill="none" stroke="#25232B" stroke-width="3.5"/><circle cx="32" cy="32" r="9" fill="#91C9E8" stroke="#25232B" stroke-width="3"/><circle cx="52" cy="22" r="4.5" fill="#F5C6D6" stroke="#25232B" stroke-width="2.5"/></svg>`
    ),
    draw: (ctx, size) => {
      const r = size * 0.42;
      ctx.save();
      ctx.rotate(-0.38);
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r * 0.42, 0, 0, Math.PI * 2);
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = Math.max(2.5, size * 0.055);
      ctx.stroke();
      ctx.restore();

      ctx.beginPath();
      ctx.arc(0, 0, size * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#91C9E8';
      ctx.fill();
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = Math.max(2, size * 0.045);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(r * 0.85, -r * 0.35, size * 0.065, 0, Math.PI * 2);
      ctx.fillStyle = '#F5C6D6';
      ctx.fill();
      ctx.stroke();
    },
  },
  {
    id: 'pixel-heart',
    name: 'Cherry Heart',
    category: 'pixel',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M16 16H26V22H38V16H48V22H54V34H48V40H42V46H36V52H28V46H22V40H16V34H10V22H16Z" fill="#D94B52" stroke="#25232B" stroke-width="3"/><rect x="16" y="22" width="6" height="6" fill="#FFF8F5"/></svg>`
    ),
    draw: (ctx, size) => {
      const unit = size / 10;
      const pattern = [
        [0, 1, 1, 0, 0, 1, 1, 0],
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
        [1, 1, 1, 1, 1, 1, 1, 1],
        [0, 1, 1, 1, 1, 1, 1, 0],
        [0, 0, 1, 1, 1, 1, 0, 0],
        [0, 0, 0, 1, 1, 0, 0, 0],
      ];
      const startX = -4 * unit;
      const startY = -3.5 * unit;
      pattern.forEach((row, ry) => {
        row.forEach((cell, cx) => {
          if (!cell) return;
          ctx.fillStyle = ry === 1 && cx === 1 ? '#FFF8F5' : '#D94B52';
          ctx.fillRect(startX + cx * unit, startY + ry * unit, unit + 0.5, unit + 0.5);
          ctx.strokeStyle = '#25232B';
          ctx.lineWidth = 1;
          ctx.strokeRect(startX + cx * unit, startY + ry * unit, unit, unit);
        });
      });
    },
  },
  {
    id: 'espresso-cup',
    name: 'Floppy Disk',
    category: 'retro',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="10" y="10" width="44" height="44" rx="4" fill="#BDA7DC" stroke="#25232B" stroke-width="3.5"/><rect x="18" y="10" width="24" height="16" fill="#FFF8F5" stroke="#25232B" stroke-width="2.5"/><rect x="18" y="34" width="28" height="20" fill="#F9DDE5" stroke="#25232B" stroke-width="2.5"/></svg>`
    ),
    draw: (ctx, size) => {
      const s = size / 64;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(-32, -32);
      ctx.fillStyle = '#BDA7DC';
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.roundRect(10, 10, 44, 44, 4);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#FFF8F5';
      ctx.fillRect(18, 10, 24, 16);
      ctx.strokeRect(18, 10, 24, 16);

      ctx.fillStyle = '#F9DDE5';
      ctx.fillRect(18, 34, 28, 20);
      ctx.strokeRect(18, 34, 28, 20);
      ctx.restore();
    },
  },
  {
    id: 'coffee-bean',
    name: 'Aqua Cursor',
    category: 'pixel',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M16 10L48 34L33 36L40 52L32 55L25 39L16 47Z" fill="#79C9C8" stroke="#25232B" stroke-width="3.5" stroke-linejoin="round"/></svg>`
    ),
    draw: (ctx, size) => {
      const s = size / 64;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(-32, -32);
      ctx.beginPath();
      ctx.moveTo(16, 10);
      ctx.lineTo(48, 34);
      ctx.lineTo(33, 36);
      ctx.lineTo(40, 52);
      ctx.lineTo(32, 55);
      ctx.lineTo(25, 39);
      ctx.lineTo(16, 47);
      ctx.closePath();
      ctx.fillStyle = '#79C9C8';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#25232B';
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'sparkle-trio',
    name: 'Sparkle Duo',
    category: 'y2k',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M24 10L28 22L40 26L28 30L24 42L20 30L8 26L20 22Z" fill="#F5C6D6" stroke="#25232B" stroke-width="2.5"/><path d="M46 32L49 40L57 43L49 46L46 54L43 46L35 43L43 40Z" fill="#79C9C8" stroke="#25232B" stroke-width="2"/></svg>`
    ),
    draw: (ctx, size) => {
      const draw4Star = (ox: number, oy: number, r: number, fill: string) => {
        ctx.save();
        ctx.translate(ox, oy);
        ctx.beginPath();
        ctx.moveTo(0, -r);
        ctx.lineTo(r * 0.26, -r * 0.26);
        ctx.lineTo(r, 0);
        ctx.lineTo(r * 0.26, r * 0.26);
        ctx.lineTo(0, r);
        ctx.lineTo(-r * 0.26, r * 0.26);
        ctx.lineTo(-r, 0);
        ctx.lineTo(-r * 0.26, -r * 0.26);
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
        ctx.strokeStyle = '#25232B';
        ctx.lineWidth = Math.max(1.8, size * 0.04);
        ctx.stroke();
        ctx.restore();
      };
      draw4Star(-size * 0.14, -size * 0.12, size * 0.28, '#F5C6D6');
      draw4Star(size * 0.22, size * 0.16, size * 0.18, '#79C9C8');
    },
  },
  {
    id: 'chrome-bow',
    name: 'Pink Ribbon',
    category: 'cute',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><path d="M32 32C22 18 10 18 10 28C10 38 22 38 32 32ZM32 32C42 18 54 18 54 28C54 38 42 38 32 32Z" fill="#F5C6D6" stroke="#25232B" stroke-width="3"/><circle cx="32" cy="32" r="5" fill="#F3D477" stroke="#25232B" stroke-width="2.5"/><path d="M28 36L20 50M36 36L44 50" stroke="#25232B" stroke-width="3" stroke-linecap="round"/></svg>`
    ),
    draw: (ctx, size) => {
      const s = size / 64;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(-32, -32);
      ctx.fillStyle = '#F5C6D6';
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = 3;

      ctx.beginPath();
      ctx.moveTo(32, 32);
      ctx.bezierCurveTo(22, 16, 10, 18, 10, 28);
      ctx.bezierCurveTo(10, 38, 22, 40, 32, 32);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(32, 32);
      ctx.bezierCurveTo(42, 16, 54, 18, 54, 28);
      ctx.bezierCurveTo(54, 38, 42, 40, 32, 32);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(28, 35);
      ctx.lineTo(20, 50);
      ctx.moveTo(36, 35);
      ctx.lineTo(44, 50);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(32, 32, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#F3D477';
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'digicam-badge',
    name: 'REC Badge',
    category: 'retro',
    previewPath: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect x="6" y="20" width="52" height="24" rx="4" fill="#25232B" stroke="#FFF8F5" stroke-width="2"/><circle cx="19" cy="32" r="5" fill="#D94B52"/><text x="29" y="36" fill="#FFF8F5" font-family="monospace" font-size="12" font-weight="bold">REC</text></svg>`
    ),
    draw: (ctx, size) => {
      const w = size * 0.88;
      const h = size * 0.4;
      ctx.beginPath();
      ctx.roundRect(-w / 2, -h / 2, w, h, 4);
      ctx.fillStyle = '#25232B';
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, size * 0.03);
      ctx.strokeStyle = '#FFF8F5';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(-w * 0.27, 0, h * 0.24, 0, Math.PI * 2);
      ctx.fillStyle = '#D94B52';
      ctx.fill();

      ctx.fillStyle = '#FFF8F5';
      ctx.font = `bold ${Math.round(h * 0.48)}px "Space Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText('REC', -w * 0.1, 1);
    },
  },
];

export interface SideBuddyPreset {
  id: string;
  name: string;
  subtitle: string;
  previewUrl: string;
  draw: (ctx: CanvasRenderingContext2D, size: number) => void;
}

export const SIDE_BUDDIES: SideBuddyPreset[] = [
  {
    id: 'latte-mascot',
    name: 'Win2K Window',
    subtitle: 'Smiling Y2K popup buddy',
    previewUrl: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect x="12" y="16" width="72" height="64" rx="4" fill="#FFF8F5" stroke="#25232B" stroke-width="3.5"/><rect x="12" y="16" width="72" height="16" fill="#91C9E8" stroke="#25232B" stroke-width="3.5"/><circle cx="38" cy="52" r="3.5" fill="#25232B"/><circle cx="58" cy="52" r="3.5" fill="#25232B"/><path d="M40 60Q48 67 56 60" fill="none" stroke="#D94B52" stroke-width="3.5" stroke-linecap="round"/></svg>`
    ),
    draw: (ctx, size) => {
      const s = size / 96;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(-48, -48);
      ctx.fillStyle = '#FFF8F5';
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = 3.5;
      ctx.fillRect(12, 16, 72, 64);
      ctx.strokeRect(12, 16, 72, 64);

      ctx.fillStyle = '#91C9E8';
      ctx.fillRect(12, 16, 72, 16);
      ctx.strokeRect(12, 16, 72, 16);

      ctx.fillStyle = '#25232B';
      ctx.beginPath();
      ctx.arc(38, 52, 3.5, 0, Math.PI * 2);
      ctx.arc(58, 52, 3.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#D94B52';
      ctx.beginPath();
      ctx.moveTo(40, 60);
      ctx.quadraticCurveTo(48, 67, 56, 60);
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'chrome-star-buddy',
    name: 'Butter Starlet',
    subtitle: 'Winking Y2K star buddy',
    previewUrl: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><path d="M48 8L58 36L88 48L58 60L48 88L38 60L8 48L38 36Z" fill="#F3D477" stroke="#25232B" stroke-width="3.5"/><circle cx="41" cy="46" r="3" fill="#25232B"/><path d="M52 46Q56 43 59 46" fill="none" stroke="#25232B" stroke-width="3" stroke-linecap="round"/><path d="M44 54Q48 58 52 54" fill="none" stroke="#D94B52" stroke-width="2.5" stroke-linecap="round"/></svg>`
    ),
    draw: (ctx, size) => {
      const s = size / 96;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(-48, -48);
      ctx.beginPath();
      ctx.moveTo(48, 8);
      ctx.lineTo(58, 36);
      ctx.lineTo(88, 48);
      ctx.lineTo(58, 60);
      ctx.lineTo(48, 88);
      ctx.lineTo(38, 60);
      ctx.lineTo(8, 48);
      ctx.lineTo(38, 36);
      ctx.closePath();
      ctx.fillStyle = '#F3D477';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#25232B';
      ctx.stroke();

      ctx.fillStyle = '#25232B';
      ctx.beginPath();
      ctx.arc(41, 46, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(52, 46);
      ctx.quadraticCurveTo(56, 43, 59, 46);
      ctx.stroke();
      ctx.strokeStyle = '#D94B52';
      ctx.beginPath();
      ctx.moveTo(44, 54);
      ctx.quadraticCurveTo(48, 58, 52, 54);
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'retro-cam-buddy',
    name: 'Pink Digicam',
    subtitle: '2004 pocket digital cam',
    previewUrl: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><rect x="12" y="26" width="72" height="48" rx="6" fill="#F5C6D6" stroke="#25232B" stroke-width="3.5"/><rect x="20" y="18" width="18" height="8" rx="2" fill="#91C9E8" stroke="#25232B" stroke-width="2.5"/><circle cx="52" cy="50" r="15" fill="#25232B" stroke="#FFF8F5" stroke-width="3"/><circle cx="52" cy="50" r="7" fill="#79C9C8"/><rect x="20" y="34" width="12" height="8" rx="2" fill="#F3D477" stroke="#25232B" stroke-width="2"/></svg>`
    ),
    draw: (ctx, size) => {
      const s = size / 96;
      ctx.save();
      ctx.scale(s, s);
      ctx.translate(-48, -48);
      ctx.beginPath();
      ctx.roundRect(20, 18, 18, 8, 2);
      ctx.fillStyle = '#91C9E8';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#25232B';
      ctx.stroke();

      ctx.beginPath();
      ctx.roundRect(12, 26, 72, 48, 6);
      ctx.fillStyle = '#F5C6D6';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(52, 50, 15, 0, Math.PI * 2);
      ctx.fillStyle = '#25232B';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#FFF8F5';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(52, 50, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#79C9C8';
      ctx.fill();

      ctx.beginPath();
      ctx.roundRect(20, 34, 12, 8, 2);
      ctx.fillStyle = '#F3D477';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#25232B';
      ctx.stroke();
      ctx.restore();
    },
  },
  {
    id: 'vinyl-buddy',
    name: 'CD-ROM Disc',
    subtitle: 'Retro iridescent CD',
    previewUrl: makeSvgDataUri(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96"><circle cx="48" cy="48" r="36" fill="#91C9E8" stroke="#25232B" stroke-width="3.5"/><circle cx="48" cy="48" r="24" fill="none" stroke="#BDA7DC" stroke-width="3"/><circle cx="48" cy="48" r="13" fill="#F5C6D6" stroke="#25232B" stroke-width="2.5"/><circle cx="48" cy="48" r="5" fill="#FFF8F5" stroke="#25232B" stroke-width="2"/></svg>`
    ),
    draw: (ctx, size) => {
      const r = size * 0.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = '#91C9E8';
      ctx.fill();
      ctx.lineWidth = 3.5;
      ctx.strokeStyle = '#25232B';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.68, 0, Math.PI * 2);
      ctx.strokeStyle = '#BDA7DC';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = '#F5C6D6';
      ctx.fill();
      ctx.strokeStyle = '#25232B';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, r * 0.14, 0, Math.PI * 2);
      ctx.fillStyle = '#FFF8F5';
      ctx.fill();
      ctx.stroke();
    },
  },
];
