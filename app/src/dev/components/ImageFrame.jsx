import React, { useState, useEffect, useCallback } from 'react';
import devManifest from '../../data/dev-manifest.json';

/**
 * ImageFrame (§X4, §T2, §T3, R6-4)
 * - Looks up image record from dev-manifest.json
 * - Preserves exact real aspectRatio (never crops, object-contain)
 * - Uses blurred placeholder and crop mark corners
 * - Click opens accessible Dev Lightbox modal (Esc, ArrowLeft/Right)
 */
export default function ImageFrame({
  imageId,
  galleryIds = null,
  showCaption = true,
  className = '',
}) {
  const [loaded, setLoaded] = useState(false);
  const [errored, setErrored] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const entry = devManifest[imageId];
  const activeGallery = galleryIds && galleryIds.length ? galleryIds : [imageId];

  const closeLightbox = useCallback(() => setLightboxIdx(null), []);

  const stepLightbox = useCallback(
    (dir) => {
      setLightboxIdx((prev) => {
        if (prev === null) return null;
        return (prev + dir + activeGallery.length) % activeGallery.length;
      });
    },
    [activeGallery.length]
  );

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e) => {
      if (e.key === 'Escape') closeLightbox();
      else if (e.key === 'ArrowRight') stepLightbox(1);
      else if (e.key === 'ArrowLeft') stepLightbox(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, closeLightbox, stepLightbox]);

  if (!entry) return null;

  const openLightbox = () => {
    const idx = activeGallery.indexOf(imageId);
    setLightboxIdx(idx >= 0 ? idx : 0);
  };

  const currentLbEntry = lightboxIdx !== null ? devManifest[activeGallery[lightboxIdx]] : null;

  return (
    <>
      <figure className={`group ${className}`}>
        <button
          type="button"
          onClick={openLightbox}
          aria-label={`Open full preview: ${entry.alt}`}
          className="relative w-full block border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] rounded-[var(--dev-radius)] bg-[var(--dev-panel)] p-2 transition-colors focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)] cursor-zoom-in text-left"
        >
          {/* Crop marks on outer frame */}
          <span className="absolute top-1 left-1 w-2 h-2 border-t border-l border-[var(--dev-accent)] opacity-70 pointer-events-none" aria-hidden="true" />
          <span className="absolute top-1 right-1 w-2 h-2 border-t border-r border-[var(--dev-accent)] opacity-70 pointer-events-none" aria-hidden="true" />
          <span className="absolute bottom-1 left-1 w-2 h-2 border-b border-l border-[var(--dev-accent)] opacity-70 pointer-events-none" aria-hidden="true" />
          <span className="absolute bottom-1 right-1 w-2 h-2 border-b border-r border-[var(--dev-accent)] opacity-70 pointer-events-none" aria-hidden="true" />

          <div
            className="relative w-full overflow-hidden bg-[#0D0C0B]"
            style={{
              aspectRatio: `${entry.width} / ${entry.height}`,
              backgroundImage: !loaded && entry.placeholder ? `url(${entry.placeholder})` : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            {errored ? (
              <div className="w-full h-full flex items-center justify-center p-4 dev-mono text-xs text-[var(--dev-muted)]">
                Image unavailable ({entry.id})
              </div>
            ) : (
              <img
                src={entry.src}
                srcSet={entry.srcset}
                sizes="(max-width: 768px) 100vw, 800px"
                alt={entry.alt}
                width={entry.width}
                height={entry.height}
                loading="lazy"
                onLoad={() => setLoaded(true)}
                onError={() => setErrored(true)}
                className={`w-full h-full object-contain transition-opacity duration-300 ${
                  loaded ? 'opacity-100' : 'opacity-0'
                }`}
              />
            )}
          </div>
        </button>
        {showCaption && (
          <figcaption className="mt-1.5 text-xs text-[var(--dev-muted)] leading-snug">
            {entry.alt}
          </figcaption>
        )}
      </figure>

      {/* Lightbox Modal */}
      {lightboxIdx !== null && currentLbEntry && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Screenshot lightbox"
          className="fixed inset-0 z-50 bg-[#0A0908]/95 flex flex-col justify-between p-4 md:p-8"
          onClick={closeLightbox}
        >
          <div className="flex items-center justify-between text-xs dev-mono text-[var(--dev-muted)]" onClick={(e) => e.stopPropagation()}>
            <span>
              {lightboxIdx + 1} / {activeGallery.length}
            </span>
            <button
              type="button"
              onClick={closeLightbox}
              className="px-3 py-1 border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] text-[var(--dev-text)] rounded-[var(--dev-radius)] focus-visible:outline-2 focus-visible:outline-[var(--dev-accent)]"
            >
              Close (Esc)
            </button>
          </div>

          <div className="flex-1 flex items-center justify-center my-4 min-h-0" onClick={(e) => e.stopPropagation()}>
            <img
              src={currentLbEntry.src}
              srcSet={currentLbEntry.srcset}
              alt={currentLbEntry.alt}
              className="max-w-full max-h-full object-contain border border-[var(--dev-line-strong)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4" onClick={(e) => e.stopPropagation()}>
            <p className="text-xs md:text-sm text-[var(--dev-text)] max-w-2xl">{currentLbEntry.alt}</p>
            {activeGallery.length > 1 && (
              <div className="flex items-center gap-2 dev-mono text-xs">
                <button
                  type="button"
                  onClick={() => stepLightbox(-1)}
                  className="px-3 py-1 border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] text-[var(--dev-text)] rounded-[var(--dev-radius)]"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => stepLightbox(1)}
                  className="px-3 py-1 border border-[var(--dev-line-strong)] hover:border-[var(--dev-accent)] text-[var(--dev-text)] rounded-[var(--dev-radius)]"
                >
                  Next →
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
