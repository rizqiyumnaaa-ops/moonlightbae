import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as envConfig from '../config/env';
import { DEFAULT_CROP, useSessionStore } from '../contexts/useSessionStore';
import { useCamera } from '../hooks/useCamera';
import App from '../App';
import { generateSessionGif } from '../utils/gifEncoder';
import { validateImageFile } from '../utils/fileValidation';

function renderIntoDom(element: React.ReactElement) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  let root: Root | null = null;
  act(() => {
    root = createRoot(container);
    root.render(element);
  });
  return {
    container,
    unmount: () => {
      act(() => {
        root?.unmount();
      });
      container.remove();
    },
  };
}

describe('Integration & Regression QA Suite', () => {
  beforeEach(() => {
    useSessionStore.getState().resetSession();
    window.history.pushState({}, '', '/');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('renders Landing Page with required Webcore CTAs and navigation links', () => {
    const { container, unmount } = renderIntoDom(<App />);
    const text = container.textContent || '';
    expect(text).toContain('OPEN PHOTO STUDIO');
    expect(text).toContain('EXPLORE TEMPLATES');
    expect(text).toContain('MOONLIGHTBAE');
    expect(text).toContain('Photo Strip Template Gallery');
    unmount();
  }, 15000);

  it('supports direct route navigation (/studio, /ldr, /ldr/CODE) and redirects unknown routes', () => {
    window.history.pushState({}, '', '/studio');
    const studioMount = renderIntoDom(<App />);
    expect(studioMount.container.textContent).toContain('01. Photos');
    studioMount.unmount();

    vi.spyOn(envConfig, 'isSupabaseConfigured').mockReturnValue(false);
    window.history.pushState({}, '', '/ldr/ABC123');
    const ldrMount = renderIntoDom(<App />);
    expect(ldrMount.container.textContent).toContain(
      'Supabase Configuration Needed for LDR Mode'
    );
    ldrMount.unmount();

    window.history.pushState({}, '', '/non-existent-route');
    const fallbackMount = renderIntoDom(<App />);
    expect(fallbackMount.container.textContent).toContain('OPEN PHOTO STUDIO');
    fallbackMount.unmount();
  }, 15000);

  it('prevents advancing past Step 01 with 0 photos and allows full Step 01 -> 02 -> 03 flow when a photo exists', () => {
    window.history.pushState({}, '', '/studio');
    const { container, unmount } = renderIntoDom(<App />);

    const nextBtn = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Next')
    );
    expect(nextBtn).toBeTruthy();

    act(() => {
      nextBtn?.click();
    });
    expect(useSessionStore.getState().currentStep).toBe(1);

    act(() => {
      useSessionStore.getState().setPhotoAtSlot(0, {
        id: 'test-slot-0',
        slotIndex: 0,
        dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
        source: 'upload',
        mirrored: false,
        createdAt: Date.now(),
        crop: { ...DEFAULT_CROP },
      });
    });

    act(() => {
      nextBtn?.click();
    });
    expect(useSessionStore.getState().currentStep).toBe(2);
    expect(container.textContent).toContain('Template Explorer');

    const nextBtn2 = Array.from(container.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Next')
    );
    act(() => {
      nextBtn2?.click();
    });
    expect(useSessionStore.getState().currentStep).toBe(3);
    expect(container.textContent).toContain('YOUR MEMORIES ARE READY!');
    unmount();
  }, 15000);

  it('starts, stops, cleans up tracks, and handles denied permissions in useCamera', async () => {
    const stopSpy = vi.fn();
    const mockStream = {
      getTracks: () => [{ stop: stopSpy }],
      getVideoTracks: () => [
        {
          stop: stopSpy,
          getSettings: () => ({ deviceId: 'cam-1' }),
          getCapabilities: () => ({}),
        },
      ],
    } as unknown as MediaStream;

    const getUserMediaSpy = vi.fn().mockResolvedValue(mockStream);
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: {
        getUserMedia: getUserMediaSpy,
        enumerateDevices: vi.fn().mockResolvedValue([
          { kind: 'videoinput', deviceId: 'cam-1', label: 'Front Cam' },
        ]),
      },
    });

    let hookApi: ReturnType<typeof useCamera> | null = null;
    const Harness = () => {
      hookApi = useCamera();
      return null;
    };

    const { unmount } = renderIntoDom(<Harness />);

    await act(async () => {
      const ok = await hookApi!.startCamera();
      expect(ok).toBe(true);
    });
    expect(hookApi!.permission).toBe('granted');

    act(() => {
      hookApi!.stopCamera();
    });
    expect(stopSpy).toHaveBeenCalled();
    expect(hookApi!.permission).toBe('idle');

    const deniedErr = new DOMException('Denied', 'NotAllowedError');
    getUserMediaSpy.mockRejectedValueOnce(deniedErr);
    await act(async () => {
      const ok = await hookApi!.startCamera();
      expect(ok).toBe(false);
    });
    expect(hookApi!.permission).toBe('denied');
    expect(hookApi!.errorMessage).toContain('denied');

    unmount();
  });

  it('accepts empty-MIME files with valid extensions and rejects invalid formats', () => {
    const emptyMimeJpg = new File(['abc'], 'photo.JPEG', { type: '' });
    const badText = new File(['hello'], 'notes.txt', { type: 'text/plain' });
    expect(validateImageFile(emptyMimeJpg).valid).toBe(true);
    expect(validateImageFile(badText).valid).toBe(false);
  });

  it('encodes a real GIF89a Blob via gifenc when given session photos', async () => {
    // Mock 2D Canvas context in jsdom for gifEncoder verification
    const fakeRgba = new Uint8ClampedArray(480 * 600 * 4).fill(240);
    const mockCtx = {
      fillStyle: '',
      strokeStyle: '',
      lineWidth: 1,
      font: '',
      textAlign: 'center',
      textBaseline: 'middle',
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      filter: 'none',
      fillRect: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      beginPath: vi.fn(),
      roundRect: vi.fn(),
      clip: vi.fn(),
      stroke: vi.fn(),
      save: vi.fn(),
      restore: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      drawImage: vi.fn(),
      createRadialGradient: () => ({ addColorStop: vi.fn() }),
      getImageData: () => ({ data: fakeRgba }),
      putImageData: vi.fn(),
    };

    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      mockCtx as unknown as CanvasRenderingContext2D
    );

    // Mock Image onload in jsdom
    const origImage = globalThis.Image;
    class MockImage {
      naturalWidth = 400;
      naturalHeight = 300;
      width = 400;
      height = 300;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_val: string) {
        queueMicrotask(() => this.onload?.());
      }
    }
    globalThis.Image = MockImage as unknown as typeof Image;

    try {
      const store = useSessionStore.getState();
      store.setPhotoAtSlot(0, {
        id: 'gif-1',
        slotIndex: 0,
        dataUrl: 'data:image/png;base64,iVBORw0KGgo=',
        source: 'upload',
        mirrored: false,
        createdAt: 1,
        crop: { ...DEFAULT_CROP },
      });

      const blob = await generateSessionGif(useSessionStore.getState());
      expect(blob.type).toBe('image/gif');
      expect(blob.size).toBeGreaterThan(20);

      const buf = await new Promise<ArrayBuffer>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as ArrayBuffer);
        reader.onerror = () => reject(reader.error);
        reader.readAsArrayBuffer(blob.slice(0, 6));
      });
      const headerBytes = new Uint8Array(buf);
      const header = String.fromCharCode(...headerBytes);
      expect(header).toBe('GIF89a');
    } finally {
      globalThis.Image = origImage;
    }
  });
});
