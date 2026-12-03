import React, { Suspense } from 'react';
import HeroDesk from '../components/sections/HeroDesk';
import Ticker from '../components/sections/Ticker';

// Split below-the-fold sections out of initial Home critical path to slash TBT & main-thread layout work
const SelectedPlates = React.lazy(() => import('../components/sections/SelectedPlates'));
const AboutTeaser = React.lazy(() => import('../components/sections/AboutTeaser'));
const IndexTeaser = React.lazy(() => import('../components/sections/IndexTeaser'));
const ContactCallout = React.lazy(() => import('../components/sections/ContactCallout'));

export default function Home() {
  return (
    <div className="w-full">
      {/* 01. Hero: "The Desk" with Draggable Graphic Prints */}
      <HeroDesk />

      {/* Disciplines Marquee Ticker */}
      <Ticker />

      <Suspense fallback={<div className="min-h-[2400px] w-full bg-[var(--color-bg)]" />}>
        {/* 02. Selected Work: Flagship Plates with Full-Bleed Color Turns */}
        <SelectedPlates />

        {/* 03. About Teaser (CV-based facts) */}
        <AboutTeaser />

        {/* 04. Archive Teaser on Warm Darker Paper */}
        <IndexTeaser />

        {/* 05. Contact Callout with Signal Orange Full Bleed */}
        <ContactCallout />
      </Suspense>
    </div>
  );
}
