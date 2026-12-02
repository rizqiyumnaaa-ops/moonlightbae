export type ShotCount = 3 | 4;

export type StudioStep = 1 | 2 | 3;

export type TemplateId =
  | 'classic-vertical'
  | 'retro-film'
  | 'y2k-chrome'
  | 'vintage-coffee'
  | 'minimal-editorial'
  | 'polaroid-inspired'
  | 'futuristic-digital'
  | 'custom-frame';

export type FilterId =
  | 'original'
  | 'vintage'
  | 'warm'
  | 'cool'
  | 'sepia'
  | 'bw'
  | 'retro-film'
  | 'faded'
  | 'cinematic'
  | 'soft-glow'
  | 'coffee-tone';

export type PaperToneId =
  | 'cream'
  | 'latte'
  | 'mocha'
  | 'espresso'
  | 'white'
  | 'black';

export type BackdropId =
  | 'cream-studio'
  | 'coffee-studio'
  | 'retro-grid'
  | 'metallic'
  | 'soft-gradient'
  | 'vintage-texture'
  | 'custom-upload';

export interface CropSettings {
  zoom: number; // 1.0 to 3.0
  offsetX: number; // -1 to 1 normalized pan offset
  offsetY: number; // -1 to 1 normalized pan offset
  rotation: number; // degrees: 0, 90, 180, 270 or fine
}

export interface PhotoAdjustments {
  brightness: number; // 70 to 130 (%)
  contrast: number; // 70 to 130 (%)
  saturation: number; // 50 to 150 (%)
  warmth: number; // -40 to 40
}

export interface CapturedPhoto {
  id: string;
  slotIndex: number;
  dataUrl: string;
  source: 'camera' | 'upload' | 'ldr';
  mirrored: boolean;
  createdAt: number;
  crop: CropSettings;
  authorLabel?: string;
}

export interface StickerInstance {
  id: string;
  stickerId: string;
  x: number; // 0..1 normalized relative to strip width
  y: number; // 0..1 normalized relative to strip height
  scale: number; // 0.4..2.5
  rotation: number; // -180..180
}

export interface CustomTextLayer {
  id: string;
  text: string;
  x: number; // 0..1 normalized
  y: number; // 0..1 normalized
  fontSize: number; // px in 600px base width
  color: string;
  fontFamily: 'display' | 'pixel' | 'mono' | 'sans';
  align: 'left' | 'center' | 'right';
  rotation: number;
}

export interface SideBuddyConfig {
  enabled: boolean;
  buddyId: string; // preset id or 'custom'
  customImageUrl: string | null;
  side: 'left' | 'right';
  offsetY: number; // 0.05..0.95 normalized along strip height
  offsetX: number; // -30..30 px protrusion
  scale: number; // 0.5..1.8
  rotation: number; // -45..45
}

export interface TemplateConfig {
  id: TemplateId;
  name: string;
  subtitle: string;
  badge: string;
  dimensions: {
    3: { width: number; height: number };
    4: { width: number; height: number };
  };
  paddingTop: number;
  paddingBottom: number;
  paddingX: number;
  slotGap: number;
  slotRadius: number;
  borderWidth: number;
  defaultPaperTone: PaperToneId;
  accentColor: string;
  headerText: string;
  footerDefault: string;
  decorStyle:
    | 'classic'
    | 'film'
    | 'chrome'
    | 'coffee'
    | 'editorial'
    | 'polaroid'
    | 'digital'
    | 'custom';
}

export interface CustomFrameSettings {
  borderWidth: number;
  slotGap: number;
  paddingX: number;
  paddingTop: number;
  paddingBottom: number;
  slotRadius: number;
  customBorderColor: string;
  resolutionScale: 1 | 1.5 | 2;
}

export interface ExportSettings {
  includeBackdropInPng: boolean;
  pngScale: 1 | 1.5 | 2;
  gifFrameDelayMs: number;
  videoDurationPerPhotoMs: number;
}

export interface PhotoboothSessionState {
  sessionId: string;
  currentStep: StudioStep;
  selectedCameraId: string;
  facingMode: 'user' | 'environment';
  mirrored: boolean;
  flashEnabled: boolean;
  soundEnabled: boolean;
  shotCount: ShotCount;
  photos: (CapturedPhoto | null)[];
  activeSlotIndex: number;
  selectedTemplate: TemplateId;
  selectedFilter: FilterId;
  adjustments: PhotoAdjustments;
  paperTone: PaperToneId;
  backdrop: BackdropId;
  customBackdropUrl: string | null;
  stickers: StickerInstance[];
  textLayers: CustomTextLayer[];
  customCaption: string;
  showDateStamp: boolean;
  dateFormat: 'YYYY.MM.DD' | 'MM/DD/YY' | 'DD MMM YYYY';
  showStarDecorations: boolean;
  showFrameDecorations: boolean;
  sideBuddy: SideBuddyConfig;
  customFrame: CustomFrameSettings;
  exportSettings: ExportSettings;
}
