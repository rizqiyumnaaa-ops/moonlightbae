import { create } from 'zustand';
import { PAPER_TONES, TEMPLATES } from '../templates/templates';
import type {
  BackdropId,
  CapturedPhoto,
  CropSettings,
  CustomFrameSettings,
  CustomTextLayer,
  ExportSettings,
  FilterId,
  PaperToneId,
  PhotoAdjustments,
  PhotoboothSessionState,
  ShotCount,
  SideBuddyConfig,
  StickerInstance,
  StudioStep,
  TemplateId,
} from '../types/photobooth';

const createSessionId = () =>
  `Y2K-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

export const DEFAULT_CROP: CropSettings = {
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
  rotation: 0,
};

export const DEFAULT_ADJUSTMENTS: PhotoAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  warmth: 0,
};

const createInitialState = (): PhotoboothSessionState => ({
  sessionId: createSessionId(),
  currentStep: 1,
  selectedCameraId: '',
  facingMode: 'user',
  mirrored: true,
  flashEnabled: false,
  soundEnabled: true,
  shotCount: 4,
  photos: [null, null, null, null],
  activeSlotIndex: 0,
  selectedTemplate: 'y2k-chrome',
  selectedFilter: 'original',
  adjustments: { ...DEFAULT_ADJUSTMENTS },
  paperTone: 'cream',
  backdrop: 'cream-studio',
  customBackdropUrl: null,
  stickers: [],
  textLayers: [],
  customCaption: 'MOONLIGHTBAE // 2004',
  showDateStamp: true,
  dateFormat: 'YYYY.MM.DD',
  showStarDecorations: true,
  showFrameDecorations: true,
  sideBuddy: {
    enabled: false,
    buddyId: 'latte-mascot',
    customImageUrl: null,
    side: 'right',
    offsetY: 0.78,
    offsetX: 8,
    scale: 1,
    rotation: -8,
  },
  customFrame: {
    borderWidth: 5,
    slotGap: 24,
    paddingX: 46,
    paddingTop: 90,
    paddingBottom: 155,
    slotRadius: 8,
    customBorderColor: '#477FC1',
    resolutionScale: 1,
  },
  exportSettings: {
    includeBackdropInPng: false,
    pngScale: 1,
    gifFrameDelayMs: 650,
    videoDurationPerPhotoMs: 1400,
  },
});

interface SessionStore extends PhotoboothSessionState {
  setStep: (step: StudioStep) => void;
  setSelectedCameraId: (id: string) => void;
  setFacingMode: (mode: 'user' | 'environment') => void;
  toggleFacingMode: () => void;
  setMirrored: (mirrored: boolean) => void;
  setFlashEnabled: (flash: boolean) => void;
  setSoundEnabled: (sound: boolean) => void;
  setShotCount: (count: ShotCount) => void;
  setActiveSlotIndex: (index: number) => void;
  setPhotoAtSlot: (slotIndex: number, photo: CapturedPhoto | null) => void;
  updatePhotoCrop: (slotIndex: number, crop: Partial<CropSettings>) => void;
  removePhotoAtSlot: (slotIndex: number) => void;
  clearAllPhotos: () => void;
  loadMergedLDRPhotos: (photos: CapturedPhoto[]) => void;
  setTemplate: (templateId: TemplateId) => void;
  setFilter: (filterId: FilterId) => void;
  updateAdjustments: (patch: Partial<PhotoAdjustments>) => void;
  resetAdjustments: () => void;
  setPaperTone: (tone: PaperToneId) => void;
  setBackdrop: (backdrop: BackdropId, customUrl?: string | null) => void;
  addSticker: (stickerId: string) => void;
  updateSticker: (id: string, patch: Partial<StickerInstance>) => void;
  removeSticker: (id: string) => void;
  addTextLayer: (text: string) => void;
  updateTextLayer: (id: string, patch: Partial<CustomTextLayer>) => void;
  removeTextLayer: (id: string) => void;
  setCustomCaption: (caption: string) => void;
  setShowDateStamp: (show: boolean) => void;
  setDateFormat: (fmt: PhotoboothSessionState['dateFormat']) => void;
  setShowStarDecorations: (show: boolean) => void;
  setShowFrameDecorations: (show: boolean) => void;
  updateSideBuddy: (patch: Partial<SideBuddyConfig>) => void;
  updateCustomFrame: (patch: Partial<CustomFrameSettings>) => void;
  updateExportSettings: (patch: Partial<ExportSettings>) => void;
  resetSession: () => void;
}

export const useSessionStore = create<SessionStore>((set) => ({
  ...createInitialState(),

  setStep: (currentStep) => set({ currentStep }),
  setSelectedCameraId: (selectedCameraId) => set({ selectedCameraId }),
  setFacingMode: (facingMode) => set({ facingMode }),
  toggleFacingMode: () =>
    set((s) => ({
      facingMode: s.facingMode === 'user' ? 'environment' : 'user',
      selectedCameraId: '',
    })),
  setMirrored: (mirrored) => set({ mirrored }),
  setFlashEnabled: (flashEnabled) => set({ flashEnabled }),
  setSoundEnabled: (soundEnabled) => set({ soundEnabled }),
  setShotCount: (shotCount) =>
    set((s) => ({
      shotCount,
      activeSlotIndex: Math.min(s.activeSlotIndex, shotCount - 1),
    })),
  setActiveSlotIndex: (activeSlotIndex) =>
    set((s) => ({
      activeSlotIndex: Math.max(0, Math.min(s.shotCount - 1, activeSlotIndex)),
    })),

  setPhotoAtSlot: (slotIndex, photo) =>
    set((s) => {
      const next = [...s.photos];
      while (next.length < 4) next.push(null);
      next[slotIndex] = photo;
      let nextActive = s.activeSlotIndex;
      if (photo) {
        const emptyIdx = next.findIndex((p, idx) => idx < s.shotCount && !p);
        if (emptyIdx !== -1) {
          nextActive = emptyIdx;
        }
      }
      return { photos: next, activeSlotIndex: nextActive };
    }),

  updatePhotoCrop: (slotIndex, cropPatch) =>
    set((s) => {
      const next = [...s.photos];
      const existing = next[slotIndex];
      if (!existing) return s;
      next[slotIndex] = {
        ...existing,
        crop: { ...existing.crop, ...cropPatch },
      };
      return { photos: next };
    }),

  removePhotoAtSlot: (slotIndex) =>
    set((s) => {
      const next = [...s.photos];
      next[slotIndex] = null;
      return { photos: next, activeSlotIndex: slotIndex };
    }),

  clearAllPhotos: () =>
    set({
      photos: [null, null, null, null],
      activeSlotIndex: 0,
    }),

  loadMergedLDRPhotos: (incoming) =>
    set(() => {
      const padded: (CapturedPhoto | null)[] = [null, null, null, null];
      incoming.slice(0, 4).forEach((p, idx) => {
        padded[idx] = { ...p, slotIndex: idx };
      });
      const count: ShotCount = incoming.length <= 3 ? 3 : 4;
      return {
        photos: padded,
        shotCount: count,
        activeSlotIndex: 0,
        currentStep: 2,
      };
    }),

  setTemplate: (selectedTemplate) =>
    set(() => ({
      selectedTemplate,
      paperTone: TEMPLATES[selectedTemplate].defaultPaperTone,
    })),

  setFilter: (selectedFilter) => set({ selectedFilter }),

  updateAdjustments: (patch) =>
    set((s) => ({
      adjustments: { ...s.adjustments, ...patch },
    })),

  resetAdjustments: () => set({ adjustments: { ...DEFAULT_ADJUSTMENTS } }),

  setPaperTone: (paperTone) => set({ paperTone }),
  setBackdrop: (backdrop, customUrl) =>
    set((s) => ({
      backdrop,
      customBackdropUrl:
        customUrl !== undefined ? customUrl : s.customBackdropUrl,
    })),

  addSticker: (stickerId) =>
    set((s) => ({
      stickers: [
        ...s.stickers,
        {
          id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          stickerId,
          x: 0.2 + ((s.stickers.length * 0.17) % 0.6),
          y: 0.15 + ((s.stickers.length * 0.19) % 0.7),
          scale: 1,
          rotation: ((s.stickers.length % 3) - 1) * 12,
        },
      ],
    })),

  updateSticker: (id, patch) =>
    set((s) => ({
      stickers: s.stickers.map((item) =>
        item.id === id ? { ...item, ...patch } : item
      ),
    })),

  removeSticker: (id) =>
    set((s) => ({
      stickers: s.stickers.filter((item) => item.id !== id),
    })),

  addTextLayer: (text) =>
    set((s) => ({
      textLayers: [
        ...s.textLayers,
        {
          id: `txt-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          text,
          x: 0.5,
          y: 0.12 + ((s.textLayers.length * 0.14) % 0.7),
          fontSize: 28,
          color: PAPER_TONES[s.paperTone].text,
          fontFamily: 'pixel',
          align: 'center',
          rotation: 0,
        },
      ],
    })),

  updateTextLayer: (id, patch) =>
    set((s) => ({
      textLayers: s.textLayers.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    })),

  removeTextLayer: (id) =>
    set((s) => ({
      textLayers: s.textLayers.filter((t) => t.id !== id),
    })),

  setCustomCaption: (customCaption) => set({ customCaption }),
  setShowDateStamp: (showDateStamp) => set({ showDateStamp }),
  setDateFormat: (dateFormat) => set({ dateFormat }),
  setShowStarDecorations: (showStarDecorations) => set({ showStarDecorations }),
  setShowFrameDecorations: (showFrameDecorations) =>
    set({ showFrameDecorations }),

  updateSideBuddy: (patch) =>
    set((s) => ({
      sideBuddy: { ...s.sideBuddy, ...patch },
    })),

  updateCustomFrame: (patch) =>
    set((s) => ({
      customFrame: { ...s.customFrame, ...patch },
    })),

  updateExportSettings: (patch) =>
    set((s) => ({
      exportSettings: { ...s.exportSettings, ...patch },
    })),

  resetSession: () => set({ ...createInitialState() }),
}));
