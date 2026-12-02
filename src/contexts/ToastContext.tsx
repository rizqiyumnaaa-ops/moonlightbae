import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useSessionStore } from './useSessionStore';
import { playNotificationSound } from '../utils/soundEffects';
import {
  ToastContext,
  type ToastItem,
  type ToastType,
} from './toastContextInstance';

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const timersRef = useRef<Map<string, number>>(new Map());

  const dismiss = useCallback((id: string) => {
    const timer = timersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      timersRef.current.delete(id);
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      timers.clear();
    };
  }, []);

  const showToast = useCallback(
    (message: string, type: ToastType = 'info') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
      playNotificationSound(useSessionStore.getState().soundEnabled);
      const timer = window.setTimeout(() => {
        timersRef.current.delete(id);
        dismiss(id);
      }, 4200);
      timersRef.current.set(id, timer);
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-12 left-3 right-3 z-50 mx-auto flex max-w-sm flex-col gap-2.5 sm:left-auto sm:right-4 sm:mx-0 sm:w-full"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="retro-window pointer-events-auto overflow-hidden"
            >
              <div
                className={`flex items-center justify-between border-b-2 border-ink px-3 py-1 font-mono text-[10px] font-bold uppercase ${
                  toast.type === 'error'
                    ? 'bg-cherry text-cloud'
                    : toast.type === 'success'
                      ? 'bg-aquapixel text-ink'
                      : 'bg-butter text-ink'
                }`}
              >
                <span>
                  {toast.type === 'error'
                    ? 'Alert'
                    : toast.type === 'success'
                      ? 'Success'
                      : 'Notice'}
                </span>
                <button
                  type="button"
                  onClick={() => dismiss(toast.id)}
                  className="flex h-4 w-4 items-center justify-center border border-ink bg-cloud text-ink"
                  aria-label="Close notification"
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </div>
              <div className="flex items-start gap-2.5 bg-cloud p-3">
                {toast.type === 'success' && (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-digitalblue" />
                )}
                {toast.type === 'error' && (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-cherry" />
                )}
                {toast.type === 'info' && (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-ink" />
                )}
                <p className="flex-1 text-xs font-medium leading-snug text-ink">
                  {toast.message}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
};
