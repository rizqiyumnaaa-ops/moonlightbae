import React from 'react';
import { FeatureSection } from '../components/landing/FeatureSection';
import { HeroSection } from '../components/landing/HeroSection';

export const LandingPage: React.FC = () => {
  return (
    <main>
      <HeroSection />
      <FeatureSection />
    </main>
  );
};
