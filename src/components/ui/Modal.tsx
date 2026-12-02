import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { PixelStar } from './PixelAssets';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
}

export const Modal: React.FC<ModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidthClass = 'max-w-xl',
  children,
}) => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-ink/60 backdrop-blur-[2px]"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 10 }}
            transition={{ duration: 0.16 }}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            className={`retro-window relative z-10 max-h-[92vh] w-full ${maxWidthClass} overflow-hidden shadow-hard-lg`}
          >
            <div className="flex items-center justify-between gap-2 border-b-2 border-ink bg-cotton px-3 py-2 sm:px-4 sm:py-2.5">
              <div className="flex items-center gap-2 min-w-0">
                <PixelStar className="h-4 w-4 shrink-0" />
                <div className="min-w-0">
                  <h3 className="truncate font-mono text-xs font-bold uppercase tracking-wide text-ink sm:text-sm">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="truncate font-vt text-sm leading-none text-ink/80">
                      {subtitle}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-6 w-6 shrink-0 items-center justify-center border-2 border-ink bg-cherry text-cloud shadow-[1px_1px_0px_#25232B] transition hover:brightness-110"
                aria-label="Close dialog"
              >
                <X className="h-3.5 w-3.5 stroke-[2.5]" />
              </button>
            </div>
            <div className="max-h-[calc(92vh-60px)] overflow-y-auto bg-cloud p-3.5 sm:p-5">
              {children}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
