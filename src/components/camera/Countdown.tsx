import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface CountdownProps {
  value: number | null;
}

export const Countdown: React.FC<CountdownProps> = ({ value }) => {
  return (
    <AnimatePresence>
      {value !== null && (
        <motion.div
          key={value}
          initial={{ opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 1.3 }}
          transition={{ duration: 0.22 }}
          className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-ink/35"
        >
          <div className="flex h-24 w-28 items-center justify-center border-2 border-ink bg-butter shadow-hard">
            <span className="font-vt text-7xl font-bold leading-none text-ink">
              {value}
            </span>
          </div>
          <span className="mt-3 border-2 border-ink bg-cotton px-3 py-0.5 font-mono text-xs font-bold uppercase text-ink shadow-hard-sm">
            SMILE // HOLD POSE!
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
