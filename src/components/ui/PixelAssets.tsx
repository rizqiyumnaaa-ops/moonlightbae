import React from 'react';

export const PixelStar: React.FC<{
  className?: string;
  fill?: string;
}> = ({ className = 'h-6 w-6', fill = '#F3D477' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M16 2L19 13L30 16L19 19L16 30L13 19L2 16L13 13L16 2Z"
      fill={fill}
      stroke="#25232B"
      strokeWidth="2.2"
      strokeLinejoin="miter"
    />
  </svg>
);

export const PixelHeart: React.FC<{
  className?: string;
  fill?: string;
}> = ({ className = 'h-6 w-6', fill = '#D94B52' }) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 8H13V11H19V8H26V11H29V17H26V20H23V23H19V26H13V23H9V20H6V17H3V11H6V8Z"
      fill={fill}
      stroke="#25232B"
      strokeWidth="2"
    />
    <rect x="7" y="11" width="3" height="3" fill="#FFF8F5" />
  </svg>
);

export const PixelCursor: React.FC<{ className?: string }> = ({
  className = 'h-6 w-6',
}) => (
  <svg viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
    <path
      d="M6 3L25 17L16 18.5L20 27L15.5 29L11.5 20.5L6 25V3Z"
      fill="#FFF8F5"
      stroke="#25232B"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
  </svg>
);

export const RetroCamIllustration: React.FC<{ className?: string }> = ({
  className = 'h-20 w-24',
}) => (
  <svg viewBox="0 0 96 80" fill="none" className={className} aria-hidden="true">
    <rect
      x="18"
      y="10"
      width="20"
      height="10"
      rx="2"
      fill="#F3D477"
      stroke="#25232B"
      strokeWidth="3"
    />
    <rect
      x="8"
      y="20"
      width="80"
      height="50"
      rx="4"
      fill="#F5C6D6"
      stroke="#25232B"
      strokeWidth="3"
    />
    <rect x="8" y="20" width="80" height="12" fill="#91C9E8" stroke="#25232B" strokeWidth="3" />
    <circle cx="52" cy="48" r="16" fill="#25232B" stroke="#FFF8F5" strokeWidth="3" />
    <circle cx="52" cy="48" r="9" fill="#477FC1" stroke="#FFF8F5" strokeWidth="2" />
    <circle cx="49" cy="45" r="2.5" fill="#FFF8F5" />
    <rect x="16" y="38" width="14" height="10" rx="2" fill="#FFF8F5" stroke="#25232B" strokeWidth="2.5" />
    <circle cx="76" cy="39" r="3" fill="#D94B52" />
  </svg>
);

export const FolderIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M2 5H9L11 7H22V19H2V5Z"
      fill="#F3D477"
      stroke="#25232B"
      strokeWidth="2"
      strokeLinejoin="miter"
    />
  </svg>
);

export const FloppyIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="1" fill="#BDA7DC" stroke="#25232B" strokeWidth="2" />
    <rect x="7" y="3" width="9" height="6" fill="#FFF8F5" stroke="#25232B" strokeWidth="1.5" />
    <rect x="6" y="13" width="12" height="8" fill="#F9DDE5" stroke="#25232B" strokeWidth="1.5" />
  </svg>
);
