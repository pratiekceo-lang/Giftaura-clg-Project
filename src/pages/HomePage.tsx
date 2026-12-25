import React from 'react';
import { HeroSection } from '../components/HeroSection';
import { CategoryGrid } from '../components/CategoryGrid';
import { BestsellingSection } from '../components/BestsellingSection';
import { OccasionSection } from '../components/OccasionSection';
import { NewsletterSection } from '../components/NewsletterSection';

export const HomePage: React.FC = () => {
  return (
    <main>
      <HeroSection />
      <CategoryGrid />
      <BestsellingSection />
      <OccasionSection />
      <NewsletterSection />
    </main>
  );
};
