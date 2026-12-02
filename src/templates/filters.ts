import type { FilterId } from '../types/photobooth';

export interface FilterDefinition {
  id: FilterId;
  name: string;
  description: string;
  cssFilter: string;
  tintColor?: string;
  tintAlpha?: number;
  vignetteAlpha?: number;
  grainAmount?: number;
  glowAlpha?: number;
  warmth?: number;
  fadeBlack?: number;
}

export const FILM_FILTERS: Record<FilterId, FilterDefinition> = {
  original: {
    id: 'original',
    name: 'Original',
    description: 'True-to-lens crisp digital capture',
    cssFilter: 'none',
  },
  vintage: {
    id: 'vintage',
    name: 'Vintage 2000',
    description: 'Nostalgic soft fade with analog grain',
    cssFilter: 'sepia(0.24) contrast(0.95) brightness(1.04) saturate(0.9)',
    tintColor: '#F3D477',
    tintAlpha: 0.1,
    vignetteAlpha: 0.2,
    grainAmount: 10,
    fadeBlack: 0.08,
  },
  warm: {
    id: 'warm',
    name: 'Butter Warm',
    description: 'Sunny pastel butter-yellow glow',
    cssFilter: 'sepia(0.14) saturate(1.2) brightness(1.05) contrast(1.02)',
    tintColor: '#F3D477',
    tintAlpha: 0.12,
    warmth: 0.24,
  },
  cool: {
    id: 'cool',
    name: 'Cyber Cool',
    description: 'Crisp sky-blue Y2K digicam balance',
    cssFilter: 'saturate(0.94) contrast(1.06) brightness(1.03) hue-rotate(-8deg)',
    tintColor: '#91C9E8',
    tintAlpha: 0.14,
    warmth: -0.22,
  },
  sepia: {
    id: 'sepia',
    name: 'Sepia Archive',
    description: 'Classic warm monochrome toning',
    cssFilter: 'sepia(0.82) contrast(1.05) brightness(0.98)',
    tintColor: '#F5C6D6',
    tintAlpha: 0.08,
    vignetteAlpha: 0.18,
  },
  bw: {
    id: 'bw',
    name: 'Black & White',
    description: 'High-contrast monochrome film print',
    cssFilter: 'grayscale(1) contrast(1.18) brightness(1.02)',
    vignetteAlpha: 0.18,
    grainAmount: 8,
  },
  'retro-film': {
    id: 'retro-film',
    name: 'Retro Film',
    description: 'Analog 35mm emulsion with rich shadows',
    cssFilter: 'contrast(1.12) saturate(1.14) sepia(0.12) brightness(0.98)',
    tintColor: '#BDA7DC',
    tintAlpha: 0.08,
    vignetteAlpha: 0.26,
    grainAmount: 14,
    fadeBlack: 0.06,
  },
  faded: {
    id: 'faded',
    name: 'Pastel Faded',
    description: 'Lifted shadows & dreamy matte print',
    cssFilter: 'contrast(0.85) brightness(1.08) saturate(0.86)',
    tintColor: '#F9DDE5',
    tintAlpha: 0.16,
    fadeBlack: 0.15,
  },
  cinematic: {
    id: 'cinematic',
    name: 'Cinematic',
    description: 'Deep ink shadows & dramatic contrast',
    cssFilter: 'contrast(1.22) saturate(0.98) brightness(0.96)',
    tintColor: '#477FC1',
    tintAlpha: 0.1,
    vignetteAlpha: 0.32,
  },
  'soft-glow': {
    id: 'soft-glow',
    name: 'Dreamy Glow',
    description: 'Cotton-candy halation bloom & soft highlights',
    cssFilter: 'brightness(1.08) contrast(0.94) saturate(1.08)',
    glowAlpha: 0.28,
    tintColor: '#F5C6D6',
    tintAlpha: 0.12,
  },
  'coffee-tone': {
    id: 'coffee-tone',
    name: 'Y2K Pastel Pop',
    description: 'Signature Baby Pink & Lavender LUT',
    cssFilter: 'contrast(1.05) saturate(1.12) brightness(1.03)',
    tintColor: '#F5C6D6',
    tintAlpha: 0.16,
    vignetteAlpha: 0.16,
    fadeBlack: 0.05,
  },
};

export const FILTER_LIST = Object.values(FILM_FILTERS);
