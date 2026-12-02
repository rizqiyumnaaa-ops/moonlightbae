import type { BackdropId } from '../types/photobooth';

export interface BackdropDefinition {
  id: BackdropId;
  name: string;
  description: string;
  previewCss: string;
  drawCanvas: (ctx: CanvasRenderingContext2D, width: number, height: number) => void;
}

export const BACKDROPS: Record<BackdropId, BackdropDefinition> = {
  'cream-studio': {
    id: 'cream-studio',
    name: 'Cloud Grid',
    description: 'Cloud white desktop with sky-blue pixel grid',
    previewCss:
      'linear-gradient(#91C9E8 1px, transparent 1px), linear-gradient(90deg, #91C9E8 1px, transparent 1px), #FFF8F5',
    drawCanvas: (ctx, w, h) => {
      ctx.fillStyle = '#FFF8F5';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(71, 127, 193, 0.24)';
      ctx.lineWidth = 1.5;
      const step = 34;
      for (let x = 0; x <= w; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
  },
  'coffee-studio': {
    id: 'coffee-studio',
    name: 'Baby Pink Dots',
    description: 'Cotton-candy polka dot Y2K backdrop',
    previewCss:
      'radial-gradient(#25232B 1.5px, transparent 1.5px), #F9DDE5',
    drawCanvas: (ctx, w, h) => {
      ctx.fillStyle = '#F9DDE5';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = 'rgba(37, 35, 43, 0.16)';
      for (let x = 16; x < w; x += 28) {
        for (let y = 16; y < h; y += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  'retro-grid': {
    id: 'retro-grid',
    name: 'Lavender Checker',
    description: 'Retro webcore pastel gingham checker',
    previewCss:
      'linear-gradient(45deg, rgba(189,167,220,0.45) 25%, transparent 25%), linear-gradient(-45deg, rgba(189,167,220,0.45) 25%, transparent 25%), #FFF8F5',
    drawCanvas: (ctx, w, h) => {
      ctx.fillStyle = '#FFF8F5';
      ctx.fillRect(0, 0, w, h);
      const size = 36;
      for (let x = 0; x < w; x += size) {
        for (let y = 0; y < h; y += size) {
          if (((x / size) + (y / size)) % 2 === 0) {
            ctx.fillStyle = 'rgba(189, 167, 220, 0.35)';
            ctx.fillRect(x, y, size, size);
          }
        }
      }
    },
  },
  metallic: {
    id: 'metallic',
    name: 'Sky Desktop',
    description: 'Classic Win2K sky-blue desktop solid tone',
    previewCss: '#91C9E8',
    drawCanvas: (ctx, w, h) => {
      ctx.fillStyle = '#91C9E8';
      ctx.fillRect(0, 0, w, h);
    },
  },
  'soft-gradient': {
    id: 'soft-gradient',
    name: 'Pastel Dream',
    description: 'Soft baby pink to sky blue Y2K aura',
    previewCss: 'linear-gradient(135deg, #F5C6D6 0%, #FFF8F5 50%, #91C9E8 100%)',
    drawCanvas: (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#F5C6D6');
      grad.addColorStop(0.5, '#FFF8F5');
      grad.addColorStop(1, '#91C9E8');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    },
  },
  'vintage-texture': {
    id: 'vintage-texture',
    name: 'Butter Star',
    description: 'Butter yellow scrapbook with aqua stars',
    previewCss: '#F3D477',
    drawCanvas: (ctx, w, h) => {
      ctx.fillStyle = '#F3D477';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#79C9C8';
      for (let i = 0; i < 40; i++) {
        const x = ((i * 137) % 997) / 997 * w;
        const y = ((i * 293) % 991) / 991 * h;
        ctx.fillRect(x, y, 8, 8);
      }
    },
  },
  'custom-upload': {
    id: 'custom-upload',
    name: 'Custom Upload',
    description: 'Upload your own Y2K backdrop image',
    previewCss: 'linear-gradient(135deg, #F5C6D6 0%, #BDA7DC 100%)',
    drawCanvas: (ctx, w, h) => {
      ctx.fillStyle = '#F9DDE5';
      ctx.fillRect(0, 0, w, h);
    },
  },
};

export const BACKDROP_LIST = Object.values(BACKDROPS);
