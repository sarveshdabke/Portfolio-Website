import React from 'react';
import { motion } from 'motion/react';
import CropMarks from '../ui/CropMarks';

/**
 * "Four-Plate Press Pass" Page Transition (§V5, §R4-7)
 * - 4 staggered color panels (Cyan, Magenta, Yellow, plus Destination page theme)
 * - Sweeps across on route navigation like CMYK printing passes
 * - Destination label displayed prominently during brief hold
 * - Interruptible, <= 900ms duration
 * - Under prefers-reduced-motion: clean 150ms crossfade
 */
export default function PageTransition({ children, currentTheme = 'paper', pageKey }) {
  const isReduced = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const themeColors = {
    paper: '#EEE7D7',
    slice: '#F5A31A',
    dabur: '#1C5D48',
    typography: '#8E1B14',
    undefined: '#09070C',
    contact: '#FF4F12',
    work: '#121110',
    sitemap: '#E2D9C3',
  };

  const destColor = themeColors[currentTheme] || themeColors.paper;

  // Derive human-readable destination label
  const getLabel = () => {
    if (pageKey === '/') return 'HOME';
    if (pageKey === '/work') return 'ALL WORK';
    if (pageKey === '/about') return 'ABOUT';
    if (pageKey === '/contact') return 'CONTACT';
    if (pageKey === '/site-map') return 'SITE MAP';
    if (pageKey.startsWith('/work/')) {
      const slug = pageKey.replace('/work/', '').replace('-', ' ');
      return slug.toUpperCase();
    }
    return 'SARVESH DABKE';
  };

  const label = getLabel();

  // Reduced motion: gentle crossfade
  if (isReduced) {
    return (
      <motion.div
        key={`reduced-${pageKey}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.15 }}
      >
        {children}
      </motion.div>
    );
  }

  // Four-plate CMYK + Destination colors
  const plates = [
    { name: 'C', color: '#00A3E0', delay: 0 },
    { name: 'M', color: '#E5007D', delay: 0.05 },
    { name: 'Y', color: '#FFD100', delay: 0.1 },
    { name: 'DEST', color: destColor, delay: 0.15 },
  ];

  return (
    <div className="relative">
      {/* 4 Printing Plate Panels */}
      {plates.map((plate) => (
        <motion.div
          key={`plate-${plate.name}-${pageKey}`}
          initial={{ scaleY: 1 }}
          animate={{ scaleY: 0 }}
          exit={{ scaleY: 1 }}
          transition={{
            duration: 0.75,
            delay: plate.delay,
            ease: [0.76, 0, 0.24, 1],
          }}
          style={{
            backgroundColor: plate.color,
            originY: 0,
            zIndex: 8000 + (plate.name === 'DEST' ? 10 : 5),
          }}
          className="fixed inset-0 pointer-events-none flex items-center justify-center"
        >
          {plate.name === 'DEST' && (
            <div className="relative flex flex-col items-center select-none text-center px-4">
              <CropMarks size={24} className="absolute inset-8" color="var(--color-signal)" />
              <span className="font-mono text-xs uppercase tracking-[0.3em] opacity-60 mb-2">
                NAVIGATING TO
              </span>
              <span className="text-4xl md:text-7xl font-black uppercase tracking-tight font-display">
                {label}
              </span>
            </div>
          )}
        </motion.div>
      ))}

      {/* Main Page Content */}
      <motion.div
        key={`content-${pageKey}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4, delay: 0.2, ease: 'easeOut' }}
      >
        {children}
      </motion.div>
    </div>
  );
}
