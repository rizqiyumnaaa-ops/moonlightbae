import React from 'react';
import { LDRRoom } from '../components/ldr/LDRRoom';

export const LDRPage: React.FC = () => {
  return (
    <main className="min-h-[calc(100vh-140px)] y2k-bg-grid">
      <LDRRoom />
    </main>
  );
};
