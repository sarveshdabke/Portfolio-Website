import React, { useState } from 'react';
import CropMarks from './CropMarks';

/**
 * Shared Resilient Img Component (§T2, §T3)
 * - Safe aspect-ratio container
 * - Responsive srcset for raster images; direct clean src for SVGs
 * - URL normalization / encoding
 * - onError graceful neutral fallback tile (no browser broken-image icons)
 */
export default function Img({
  src,
  srcset,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  alt = '',
  width,
  height,
  aspectRatio,
  placeholder,
  priority = false,
  className = '',
  imgClassName = '',
  style = {},
  isSvg = false,
  projectLabel = 'PLATE',
  onLoad,
  onError,
  ...rest
}) {
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  // Normalize / encode src URL safely
  const resolvedSrc = src ? encodeURI(decodeURI(src)) : '';
  const calculatedAspectRatio = aspectRatio || (width && height ? width / height : undefined);

  if (hasError || !resolvedSrc) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center p-6 bg-[#EEE7D7] border border-[#121110]/20 text-[#121110] select-none ${className}`}
        style={{
          aspectRatio: calculatedAspectRatio || '4/3',
          ...style,
        }}
        role="img"
        aria-label={alt || 'Design proof specimen'}
      >
        <CropMarks size={12} color="#121110" className="absolute inset-2 opacity-40" />
        <span className="font-mono text-xs uppercase tracking-widest opacity-60 text-[var(--color-signal)] font-bold">
          {projectLabel}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-wider opacity-40 mt-1">
          [ PRESS PROOF SPECIMEN ]
        </span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{
        aspectRatio: calculatedAspectRatio,
        backgroundColor: 'transparent',
        ...style,
      }}
    >
      {/* Blur-up placeholder if provided */}
      {placeholder && !isLoaded && (
        <img
          src={placeholder}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 w-full h-full object-contain filter blur-md scale-105 pointer-events-none transition-opacity duration-500"
        />
      )}

      {/* Main image */}
      <img
        src={resolvedSrc}
        srcSet={isSvg ? undefined : srcset}
        sizes={isSvg ? undefined : sizes}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        onLoad={(e) => {
          setIsLoaded(true);
          if (onLoad) onLoad(e);
        }}
        onError={(e) => {
          if (import.meta.env.DEV) {
            console.error('[Img Error] Failed to load image at:', resolvedSrc);
          }
          setHasError(true);
          if (onError) onError(e);
        }}
        className={`w-full h-full object-contain transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : placeholder ? 'opacity-0' : 'opacity-100'
        } ${imgClassName}`}
        {...rest}
      />
    </div>
  );
}
