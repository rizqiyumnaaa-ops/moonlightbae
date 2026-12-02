import React from 'react';

export const ChromeSparkle: React.FC<{ className?: string }> = ({
  className = 'h-6 w-6',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <path
      d="M32 4L38.5 25.5L60 32L38.5 38.5L32 60L25.5 38.5L4 32L25.5 25.5L32 4Z"
      fill="#F3D477"
      stroke="#25232B"
      strokeWidth="3"
    />
  </svg>
);

export const OrbitEmblem: React.FC<{ className?: string }> = ({
  className = 'h-10 w-10',
}) => (
  <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
    <ellipse
      cx="32"
      cy="32"
      rx="26"
      ry="10"
      transform="rotate(-22 32 32)"
      stroke="#25232B"
      strokeWidth="3"
    />
    <circle cx="32" cy="32" r="8" fill="#91C9E8" stroke="#25232B" strokeWidth="3" />
    <circle cx="52" cy="22" r="3.5" fill="#F5C6D6" stroke="#25232B" strokeWidth="2" />
  </svg>
);

export const ChromePill: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 border-2 border-ink bg-cotton px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-hard-sm ${className}`}
  >
    {children}
  </span>
);
