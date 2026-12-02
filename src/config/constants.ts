export const APP_CONFIG = {
  name: 'MOONLIGHTBAE',
  shortName: 'MOONLIGHTBAE',
  tagline: 'Retro Webcore & Digital Photobooth v2.0',
  version: '2.0.4',
  defaultShotCount: 4 as const,
  countdownSeconds: 3,
  maxUploadSizeBytes: 15 * 1024 * 1024, // 15MB
  acceptedImageTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'],
  acceptedExtensions: '.jpg,.jpeg,.png,.webp',
  ldrRoomTtlHours: 4,
  defaultDimensions: {
    4: { width: 600, height: 1800 },
    3: { width: 600, height: 1500 },
  },
} as const;

export const PALETTE = {
  cottonCandy: '#F5C6D6',
  babyPink: '#F9DDE5',
  cloudWhite: '#FFF8F5',
  skyBlue: '#91C9E8',
  digitalBlue: '#477FC1',
  lavenderPop: '#BDA7DC',
  aquaPixel: '#79C9C8',
  cherryRed: '#D94B52',
  butterYellow: '#F3D477',
  inkBlack: '#25232B',
} as const;
