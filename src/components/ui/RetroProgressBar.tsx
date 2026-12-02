import React from 'react';

interface RetroProgressBarProps {
  progress: number;
  label?: string;
}

export const RetroProgressBar: React.FC<RetroProgressBarProps> = ({
  progress,
  label = 'PROCESSING...',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(progress)));

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between font-mono text-[11px] font-bold uppercase text-ink">
        <span>{label}</span>
        <span className="font-vt text-base leading-none">{clamped}%</span>
      </div>
      <div className="h-5 w-full overflow-hidden border-2 border-ink bg-cloud p-0.5 shadow-[inset_2px_2px_0px_rgba(37,35,43,0.12)]">
        <div
          className="y2k-progress-blocks h-full transition-all duration-150"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
};
