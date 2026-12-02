import React, { useEffect, useState } from 'react';
import { motion, useDragControls } from 'framer-motion';
import { Minus, Square, X } from 'lucide-react';
import { useSessionStore } from '../../contexts/useSessionStore';
import { playClickSound } from '../../utils/soundEffects';

export type TitleBarColor =
  | 'pink'
  | 'blue'
  | 'digital'
  | 'lavender'
  | 'aqua'
  | 'yellow'
  | 'red';

const TITLE_BAR_CLASSES: Record<TitleBarColor, string> = {
  pink: 'y2k-title-pink bg-cotton text-ink',
  blue: 'y2k-title-blue bg-skyblue text-ink',
  digital: 'y2k-title-digital bg-digitalblue text-cloud',
  lavender: 'y2k-title-lavender bg-lavender text-ink',
  aqua: 'y2k-title-aqua bg-aquapixel text-ink',
  yellow: 'y2k-title-yellow bg-butter text-ink',
  red: 'y2k-title-red bg-cherry text-cloud',
};

interface RetroWindowProps {
  title: string;
  icon?: React.ReactNode;
  titleBarColor?: TitleBarColor;
  statusBarText?: string;
  statusRightText?: string;
  minimizable?: boolean;
  maximizable?: boolean;
  closable?: boolean;
  defaultMinimized?: boolean;
  draggable?: boolean;
  onClose?: () => void;
  className?: string;
  bodyClassName?: string;
  children: React.ReactNode;
}

export const RetroWindow: React.FC<RetroWindowProps> = ({
  title,
  icon,
  titleBarColor = 'blue',
  statusBarText,
  statusRightText,
  minimizable = true,
  maximizable = true,
  closable = true,
  defaultMinimized = false,
  draggable = false,
  onClose,
  className = '',
  bodyClassName = 'p-4',
  children,
}) => {
  const [minimized, setMinimized] = useState(defaultMinimized);
  const [maximized, setMaximized] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const dragControls = useDragControls();
  const soundEnabled = useSessionStore((s) => s.soundEnabled);

  useEffect(() => {
    const check = () => setIsDesktop(window.innerWidth >= 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const canDrag = draggable && isDesktop && !maximized;

  const handleControlClick = (action: () => void) => {
    playClickSound(soundEnabled);
    action();
  };

  return (
    <motion.section
      drag={canDrag}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      dragConstraints={{ left: -28, right: 28, top: -18, bottom: 22 }}
      dragElastic={0.05}
      className={`retro-window flex flex-col overflow-hidden ${
        maximized ? 'ring-4 ring-butter' : ''
      } ${className}`}
    >
      {/* Windows 2000/XP Inspired Title Bar */}
      <div
        onPointerDown={(e) => {
          if (canDrag) dragControls.start(e);
        }}
        className={`flex items-center justify-between gap-2 border-b-2 border-ink px-3 py-1.5 ${
          TITLE_BAR_CLASSES[titleBarColor]
        } ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''}`}
      >
        <div className="flex min-w-0 items-center gap-2">
          {icon && <span className="shrink-0">{icon}</span>}
          <h3 className="truncate font-mono text-xs font-bold uppercase tracking-wide">
            {title}
          </h3>
        </div>

        <div
          className="flex shrink-0 items-center gap-1"
          onPointerDown={(e) => e.stopPropagation()}
        >
          {minimizable && (
            <button
              type="button"
              onClick={() => handleControlClick(() => setMinimized((m) => !m))}
              title={minimized ? 'Restore window' : 'Minimize window'}
              aria-label={minimized ? 'Restore window' : 'Minimize window'}
              className="flex h-5 w-5 items-center justify-center border border-ink bg-cloud text-ink shadow-[1px_1px_0px_#25232B] transition hover:bg-butter active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Minus className="h-3 w-3 stroke-[2.5]" />
            </button>
          )}
          {maximizable && (
            <button
              type="button"
              onClick={() =>
                handleControlClick(() => {
                  if (minimized) setMinimized(false);
                  setMaximized((m) => !m);
                })
              }
              title={maximized ? 'Restore size' : 'Highlight / Expand panel'}
              aria-label={maximized ? 'Restore size' : 'Highlight panel'}
              className="flex h-5 w-5 items-center justify-center border border-ink bg-cloud text-ink shadow-[1px_1px_0px_#25232B] transition hover:bg-skyblue active:translate-x-[1px] active:translate-y-[1px]"
            >
              <Square className="h-2.5 w-2.5 stroke-[2.5]" />
            </button>
          )}
          {closable && (
            <button
              type="button"
              onClick={() =>
                handleControlClick(() => {
                  if (onClose) onClose();
                  else setMinimized((m) => !m);
                })
              }
              title={onClose ? 'Close window' : 'Toggle window shade'}
              aria-label={onClose ? 'Close window' : 'Toggle window shade'}
              className="flex h-5 w-5 items-center justify-center border border-ink bg-cherry text-cloud shadow-[1px_1px_0px_#25232B] transition hover:brightness-110 active:translate-x-[1px] active:translate-y-[1px]"
            >
              <X className="h-3 w-3 stroke-[2.5]" />
            </button>
          )}
        </div>
      </div>

      {/* Window Content Body */}
      {!minimized && (
        <div className={`min-w-0 flex-1 bg-cloud ${bodyClassName}`}>{children}</div>
      )}

      {/* Optional Classic Status Bar */}
      {!minimized && (statusBarText || statusRightText) && (
        <div className="flex items-center justify-between gap-2 border-t-2 border-ink bg-babypink px-3 py-1 font-vt text-sm text-ink">
          <span className="truncate">{statusBarText}</span>
          {statusRightText && (
            <span className="shrink-0 border-l border-ink/40 pl-2 font-mono text-[10px] font-bold">
              {statusRightText}
            </span>
          )}
        </div>
      )}
    </motion.section>
  );
};
