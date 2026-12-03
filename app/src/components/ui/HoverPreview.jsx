import React, { useMemo } from 'react';
import { createPortal } from 'react-dom';
import manifest from '../../data/manifest.json';
import CropMarks from './CropMarks';

/**
 * Shared Hover Preview for Work Index, Home Index Teaser, and Navigation Drawer (§V6)
 * - Rendered in a portal at document.body (not clipped or affected by transformed parents)
 * - Renders artwork at real aspect ratios (zero cropping), with multi-image fans
 * - Clamped within viewport bounds
 */
export default function HoverPreview({ project, mousePos }) {
  // Resolve 1 to 3 items for the preview stack/fan
  const previewItems = useMemo(() => {
    if (!project) return [];
    const slug = project.slug;

    if (slug === 'posters') {
      return [
        manifest['posters-instagram-post-43'],
        manifest['posters-instagram-post-42'],
        manifest['posters-instagram-post-41'], // Front
      ].filter(Boolean);
    }

    if (slug === 'typography-series') {
      return [
        manifest['typography-series-instagram-post-51'],
        manifest['typography-series-instagram-post-50'],
        manifest['typography-series-instagram-post-48'], // Front
      ].filter(Boolean);
    }

    if (slug === 'logos') {
      return [
        manifest['logos-a4-7'] || manifest['logos-a4-1'],
        manifest['logos-frame-28'],
        manifest['logos-frame-20'], // Brewleaf SVG (Front)
      ].filter(Boolean);
    }

    if (slug === 'slice-society') {
      return [
        manifest['slice-society-frame-49'],
        manifest['slice-society-frame-50'], // Front
      ].filter(Boolean);
    }

    if (slug === 'dabur-redesign') {
      return [manifest['dabur-redesign-5'] || manifest['dabur-redesign-8']].filter(Boolean);
    }

    if (slug === 'undefined-streetwear') {
      return [manifest['undefined-streetwear-desktop-8'] || manifest['undefined-desktop-8']].filter(Boolean);
    }

    // Default to heroImage
    return [manifest[project.heroImage]].filter(Boolean);
  }, [project]);

  if (!project || previewItems.length === 0) return null;

  const primaryItem = previewItems[previewItems.length - 1];
  const isSvg = primaryItem.isSvg || primaryItem.type === 'svg';
  const ratio = primaryItem.aspectRatio || (primaryItem.width && primaryItem.height ? primaryItem.width / primaryItem.height : 1);
  const isPortrait = ratio < 0.95;

  // Natural dimensional bounds
  const previewHeight = isPortrait ? 360 : Math.round(380 / Math.max(1, ratio));
  const previewWidth = isPortrait ? Math.round(360 * ratio) : 380;

  // Viewport-aware positioning to never cover row title (B3)
  const winW = typeof window !== 'undefined' ? window.innerWidth : 1440;
  const winH = typeof window !== 'undefined' ? window.innerHeight : 900;

  // Fallback to center/middle if mousePos is (0,0) (e.g. keyboard focus or programmatic hover)
  const posX = mousePos && mousePos.x > 0 ? mousePos.x : winW * 0.5;
  const posY = mousePos && mousePos.y > 0 ? mousePos.y : winH * 0.5;

  // Place to the right of cursor unless on right half of screen
  const isRightSide = posX > winW * 0.52;
  const leftPos = isRightSide
    ? Math.max(24, posX - previewWidth - 44)
    : Math.min(winW - previewWidth - 24, posX + 44);

  const topPos = Math.max(
    74, // Below header
    Math.min(winH - previewHeight - 24, posY - previewHeight / 2)
  );

  if (typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-testid="hover-preview-portal"
      className="fixed pointer-events-none z-[9999] hidden lg:block transition-transform duration-100 ease-out select-none"
      style={{
        left: `${leftPos}px`,
        top: `${topPos}px`,
        width: `${previewWidth}px`,
        height: `${previewHeight}px`,
      }}
      aria-hidden="true"
    >
      <div className="relative w-full h-full">
        {previewItems.map((item, idx) => {
          const isFront = idx === previewItems.length - 1;
          const stackOffset = idx - (previewItems.length - 1); // e.g. -2, -1, 0
          const rotateDeg = stackOffset === 0 ? 0 : stackOffset === -1 ? 4 : -4;
          const xOffset = stackOffset * 16;
          const yOffset = Math.abs(stackOffset) * 6;

          const itemSrc = item.src || item.file;

          return (
            <div
              key={item.id || idx}
              className={`absolute inset-0 bg-[#EEE7D7] border border-[#121110]/30 shadow-2xl p-2 transition-transform duration-200 ${
                isFront ? 'z-20' : 'z-10 opacity-90'
              }`}
              style={{
                transform: `translate3d(${xOffset}px, ${yOffset}px, 0) rotate(${rotateDeg}deg)`,
                transformOrigin: 'bottom center',
              }}
            >
              <CropMarks size={10} color="#121110" className="absolute inset-1.5 opacity-60 pointer-events-none" />

              <div className="w-full h-full flex items-center justify-center overflow-hidden bg-black/5">
                {isSvg ? (
                  <img
                    src={itemSrc}
                    alt={item.alt || project.title}
                    className="w-full h-full object-contain p-2"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                ) : (
                  <img
                    src={itemSrc}
                    srcSet={item.srcset}
                    alt={item.alt || project.title}
                    className={`w-full h-full object-contain ${
                      project.slug === 'logos' ? 'mix-blend-multiply p-2' : ''
                    }`}
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
              </div>

              {isFront && (
                <div className="absolute bottom-1 right-2 font-mono text-[9px] uppercase tracking-wider text-[#121110]/70 bg-[#EEE7D7]/90 px-1">
                  PLATE {project.index} · {previewItems.length > 1 ? `${previewItems.length} PROOFS` : '1 PROOF'}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>,
    document.body
  );
}
