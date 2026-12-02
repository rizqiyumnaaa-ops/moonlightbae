import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  DEFAULT_ADJUSTMENTS,
  DEFAULT_CROP,
  useSessionStore,
} from '../contexts/useSessionStore';
import { BACKDROP_LIST } from '../templates/backdrops';
import { FILTER_LIST } from '../templates/filters';
import { STICKERS } from '../templates/stickers';
import { PAPER_TONES, TEMPLATE_LIST } from '../templates/templates';
import { renderFilteredPhotoToCanvas } from '../utils/canvasFilters';
import { validateImageFile } from '../utils/fileValidation';
import { calculateCoverRect } from '../utils/imageProcessing';
import { computeStripLayout, formatStampDate } from '../utils/stripRenderer';

describe('Y2K Photo Studio Core Logic', () => {
  beforeEach(() => {
    useSessionStore.getState().resetSession();
  });

  it('provides all 8 templates, 11 film filters, 6 paper tones, 7 backdrops, and 10 custom webp stickers', () => {
    expect(TEMPLATE_LIST).toHaveLength(8);
    expect(FILTER_LIST).toHaveLength(11);
    expect(Object.keys(PAPER_TONES)).toHaveLength(6);
    expect(BACKDROP_LIST).toHaveLength(7);
    const customWebpStickers = STICKERS.filter((s) =>
      s.imageUrl?.startsWith('/sticker/')
    );
    expect(customWebpStickers).toHaveLength(10);
  });

  it('computes exact default 600x1800 (4-shot) and 600x1500 (3-shot) strip layouts with consistent slots', () => {
    const store = useSessionStore.getState();

    const layout4 = computeStripLayout(store, false);
    expect(layout4.stripWidth).toBe(600);
    expect(layout4.stripHeight).toBe(1800);
    expect(layout4.slotRects).toHaveLength(4);
    expect(layout4.slotRects.every((r) => r.width === layout4.slotRects[0].width)).toBe(true);
    expect(layout4.slotRects.every((r) => r.height === layout4.slotRects[0].height)).toBe(true);

    store.setShotCount(3);
    const layout3 = computeStripLayout(useSessionStore.getState(), false);
    expect(layout3.stripWidth).toBe(600);
    expect(layout3.stripHeight).toBe(1500);
    expect(layout3.slotRects).toHaveLength(3);
    expect(layout3.slotRects.every((r) => r.width === layout3.slotRects[0].width)).toBe(true);
    expect(layout3.slotRects.every((r) => r.height === layout3.slotRects[0].height)).toBe(true);
  });

  it('preserves aspect ratio without distortion in calculateCoverRect', () => {
    const rect = calculateCoverRect(1600, 900, 500, 400, {
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      rotation: 0,
    });
    expect(rect.drawHeight).toBeCloseTo(400, 1);
    expect(rect.drawWidth / rect.drawHeight).toBeCloseTo(1600 / 900, 3);

    const zoomed = calculateCoverRect(1000, 1000, 400, 400, {
      zoom: 2,
      offsetX: 2,
      offsetY: -2,
      rotation: 0,
    });
    expect(zoomed.drawWidth).toBe(800);
    expect(zoomed.drawX).toBe(200);
    expect(zoomed.drawY).toBe(-200);
  });

  it('validates supported image formats and size limits', () => {
    const okJpg = new File(['abc'], 'snap.jpg', { type: 'image/jpeg' });
    const okWebp = new File(['abc'], 'snap.webp', { type: 'image/webp' });
    const badSvg = new File(['<svg/>'], 'bad.svg', { type: 'image/svg+xml' });

    expect(validateImageFile(okJpg).valid).toBe(true);
    expect(validateImageFile(okWebp).valid).toBe(true);
    expect(validateImageFile(badSvg).valid).toBe(false);

    const oversized = new File([new Uint8Array(16 * 1024 * 1024)], 'huge.png', {
      type: 'image/png',
    });
    expect(validateImageFile(oversized).valid).toBe(false);
  });

  it('retains captured photos, adjustments, and text alignment across steps', () => {
    const store = useSessionStore.getState();
    store.setPhotoAtSlot(0, {
      id: 'p1',
      slotIndex: 0,
      dataUrl: 'data:image/jpeg;base64,test',
      source: 'camera',
      mirrored: true,
      createdAt: 1,
      crop: { ...DEFAULT_CROP },
    });

    store.updateAdjustments({ brightness: 115, contrast: 110, warmth: 15 });
    store.addTextLayer('HELLO 2004');
    const addedId = useSessionStore.getState().textLayers[0].id;
    store.updateTextLayer(addedId, { align: 'left' });

    store.setStep(2);
    store.setTemplate('retro-film');
    store.setStep(3);
    store.setStep(1);

    const updated = useSessionStore.getState();
    expect(updated.photos[0]?.id).toBe('p1');
    expect(updated.selectedTemplate).toBe('retro-film');
    expect(updated.adjustments.brightness).toBe(115);
    expect(updated.textLayers[0].align).toBe('left');

    updated.resetAdjustments();
    expect(useSessionStore.getState().adjustments).toEqual(DEFAULT_ADJUSTMENTS);

    updated.resetSession();
    expect(useSessionStore.getState().photos.every((p) => p === null)).toBe(true);
  });

  it('formats date stamps accurately', () => {
    const sample = new Date(2026, 11, 2);
    expect(formatStampDate(sample, 'YYYY.MM.DD')).toBe('2026.12.02');
    expect(formatStampDate(sample, 'MM/DD/YY')).toBe('12/02/26');
    expect(formatStampDate(sample, 'DD MMM YYYY')).toBe('02 DEC 2026');
  });

  it('processes all 11 film filters in pixel mode and falls back safely if getImageData throws', () => {
    const mockImg = {
      naturalWidth: 100,
      naturalHeight: 100,
      width: 100,
      height: 100,
    } as unknown as HTMLImageElement;

    const createFakeCtx = (throwOnGet = false) => {
      const pixels = new Uint8ClampedArray([200, 90, 40, 255, 50, 180, 110, 255]);
      return {
        pixels,
        ctx: {
          fillStyle: '',
          globalAlpha: 1,
          globalCompositeOperation: 'source-over',
          filter: 'none',
          save: vi.fn(),
          restore: vi.fn(),
          translate: vi.fn(),
          rotate: vi.fn(),
          scale: vi.fn(),
          clearRect: vi.fn(),
          drawImage: vi.fn(),
          fillRect: vi.fn(),
          createRadialGradient: () => ({ addColorStop: vi.fn() }),
          getImageData: () => {
            if (throwOnGet) throw new DOMException('Tainted canvas', 'SecurityError');
            return { data: new Uint8ClampedArray(pixels) };
          },
          putImageData: vi.fn((imgData: ImageData) => {
            pixels.set(imgData.data);
          }),
        },
      };
    };

    const origGetCtx = HTMLCanvasElement.prototype.getContext;
    try {
      for (const filter of FILTER_LIST) {
        const fake = createFakeCtx(false);
        HTMLCanvasElement.prototype.getContext = vi
          .fn()
          .mockReturnValue(fake.ctx as unknown as CanvasRenderingContext2D);

        const out = renderFilteredPhotoToCanvas(
          mockImg,
          2,
          1,
          DEFAULT_CROP,
          filter.id,
          DEFAULT_ADJUSTMENTS
        );
        expect(out.width).toBe(2);

        if (filter.id === 'bw') {
          expect(Math.abs(fake.pixels[0] - fake.pixels[1])).toBeLessThanOrEqual(2);
          expect(Math.abs(fake.pixels[1] - fake.pixels[2])).toBeLessThanOrEqual(2);
        }
      }

      // Simulate CORS SecurityError in getImageData for filters with grain (bw, vintage, retro-film)
      for (const id of ['warm', 'vintage', 'bw', 'retro-film'] as const) {
        const fakeTainted = createFakeCtx(true);
        HTMLCanvasElement.prototype.getContext = vi
          .fn()
          .mockReturnValue(fakeTainted.ctx as unknown as CanvasRenderingContext2D);
        expect(() =>
          renderFilteredPhotoToCanvas(mockImg, 2, 1, DEFAULT_CROP, id, DEFAULT_ADJUSTMENTS)
        ).not.toThrow();
      }
    } finally {
      HTMLCanvasElement.prototype.getContext = origGetCtx;
    }
  });
});
