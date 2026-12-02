import React from 'react';
import { PhotoboothStudio } from '../components/studio/PhotoboothStudio';

export const StudioPage: React.FC = () => {
  return (
    <main className="min-h-[calc(100vh-140px)] y2k-bg-checker">
      <PhotoboothStudio />
    </main>
  );
};
