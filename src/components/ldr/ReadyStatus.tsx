import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';

interface ReadyStatusProps {
  label: string;
  name: string | null;
  ready: boolean;
  connected: boolean;
}

export const ReadyStatus: React.FC<ReadyStatusProps> = ({
  label,
  name,
  ready,
  connected,
}) => {
  return (
    <div className="flex items-center justify-between gap-2 border-2 border-ink bg-babypink p-2.5 shadow-hard-sm sm:p-3">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span
            className={`h-2.5 w-2.5 shrink-0 rounded-full border border-ink ${
              name && connected ? 'bg-aquapixel' : 'bg-ink/25'
            }`}
          />
          <span className="truncate font-vt text-sm font-bold uppercase text-digitalblue">
            {label} • {name && connected ? 'ONLINE' : name ? 'JOINED' : 'OPEN'}
          </span>
        </div>
        <p className="truncate font-pixelify text-sm font-bold text-ink sm:text-base">
          {name || 'Waiting to join...'}
        </p>
      </div>

      <div className="shrink-0">
        {!name ? (
          <span className="inline-flex items-center gap-1 border-2 border-ink bg-cloud px-2 py-1 font-mono text-[10px] font-bold text-ink">
            <Clock className="h-3 w-3" />
            <span>OPEN</span>
          </span>
        ) : ready ? (
          <span className="inline-flex items-center gap-1 border-2 border-ink bg-aquapixel px-2 py-1 font-mono text-[10px] font-bold text-ink">
            <CheckCircle2 className="h-3 w-3" />
            <span>READY!</span>
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 border-2 border-ink bg-butter px-2 py-1 font-mono text-[10px] font-bold text-ink">
            <span>PREPARING</span>
          </span>
        )}
      </div>
    </div>
  );
};
