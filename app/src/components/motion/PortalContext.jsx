import React, { createContext, useContext, useState, useRef, useCallback, useEffect, Suspense } from 'react';
import { useNavigate, useLocation, useNavigationType } from 'react-router-dom';
import { rememberDesignLocation, getSideState } from '../../data/sideStore';
import { applyRouteMeta } from '../../data/routeMeta';

const PortalOverlay = React.lazy(() => import('./PortalOverlay'));

const PortalContext = createContext(null);

let prefetchedDevPromise = null;
export function prefetchDevWorkspace() {
  if (typeof window !== 'undefined' && window.__PORTAL_TEST_FAIL__) {
    return Promise.reject(new Error('Simulated dev chunk load failure'));
  }
  if (!prefetchedDevPromise) {
    import('./PortalOverlay').catch(() => {});
    prefetchedDevPromise = import('../../dev/DevApp').then((mod) => {
      // Also warm the first couple preview images quietly
      try {
        import('../../data/dev-manifest.json').then((m) => {
          const manifest = m.default || m;
          const firstIds = ['dev-phishguard-ai-darkthemedashboard', 'dev-astra-ai-screenshot-248'];
          firstIds.forEach((id) => {
            const entry = manifest[id];
            if (entry?.src) {
              const img = new Image();
              img.src = entry.src;
            }
          });
        });
      } catch {}
      return mod;
    });
  }
  return prefetchedDevPromise;
}

export function PortalProvider({ children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const navigationType = useNavigationType();

  const [portalState, setPortalState] = useState({
    active: false,
    direction: 'to-dev', // 'to-dev' | 'to-design'
    origin: { x: 0, y: 0 },
    targetPath: '/dev',
    reducedMotion: false,
    restoreScrollY: 0,
  });

  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [errorToast, setErrorToast] = useState(null);

  const lockRef = useRef(false);
  const prevPathRef = useRef(location.pathname);
  const timersRef = useRef([]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
  }, []);

  // Note (§X6/§X7): Dev chunk prefetches cleanly on CoinSwitch hover/focus/click rather than initial page load
  // so unvisited design-side sessions never download dev code or code fonts.

  const focusMainHeading = useCallback(() => {
    const id = setTimeout(() => {
      const h1 = document.querySelector('main h1, h1');
      if (h1) {
        if (!h1.hasAttribute('tabindex')) h1.setAttribute('tabindex', '-1');
        h1.focus({ preventScroll: true });
      }
    }, 120);
    timersRef.current.push(id);
  }, []);

  const finishPortal = useCallback(
    (direction, restoreScrollY = 0) => {
      clearTimers();
      lockRef.current = false;
      setPortalState((s) => ({ ...s, active: false }));
      setLiveAnnouncement(
        direction === 'to-dev' ? 'Switched to the developer side' : 'Switched to the design side'
      );
      if (direction === 'to-design' && restoreScrollY > 0) {
        setTimeout(() => {
          window.scrollTo({ top: restoreScrollY, behavior: 'instant' });
        }, 60);
      }
      focusMainHeading();
    },
    [clearTimers, focusMainHeading]
  );

  // Skip/interrupt active transition cleanly
  const skipPortal = useCallback(() => {
    if (!portalState.active) return;
    if (portalState.targetPath && location.pathname !== portalState.targetPath) {
      navigate(portalState.targetPath);
    }
    finishPortal(portalState.direction, portalState.restoreScrollY);
  }, [portalState, location.pathname, navigate, finishPortal]);

  // Trigger portal transition from button click or programmatic call
  const triggerPortal = useCallback(
    ({ targetPath, direction = 'to-dev', origin = null, onBeforeStart = null }) => {
      if (lockRef.current) return; // Ignore duplicate triggers while active
      lockRef.current = true;
      setErrorToast(null);

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const resolvedOrigin = origin || { x: vw / 2, y: vh / 2 };

      let resolvedTarget = targetPath;
      let scrollToRestore = 0;

      if (direction === 'to-dev') {
        rememberDesignLocation(location.pathname, window.scrollY);
        resolvedTarget = targetPath || '/dev';
      } else {
        const saved = getSideState();
        resolvedTarget = targetPath || saved.lastDesignRoute || '/work';
        scrollToRestore = saved.lastDesignScrollY || 0;
      }

      onBeforeStart?.();
      applyRouteMeta(resolvedTarget);

      // Pre-kick dev chunk loading if heading to dev
      const loadPromise =
        direction === 'to-dev' ? prefetchDevWorkspace() : Promise.resolve();

      // Update prevPathRef BEFORE navigating so POP detector does not double-fire
      prevPathRef.current = resolvedTarget;

      // Reduced motion: crisp 200ms crossfade (§X7)
      if (reduced) {
        setPortalState({
          active: true,
          direction,
          origin: resolvedOrigin,
          targetPath: resolvedTarget,
          reducedMotion: true,
          restoreScrollY: scrollToRestore,
        });

        const tSwap = setTimeout(() => {
          Promise.race([
            loadPromise,
            new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 1500)),
          ])
            .then(() => {
              navigate(resolvedTarget);
              const tEnd = setTimeout(() => finishPortal(direction, scrollToRestore), 110);
              timersRef.current.push(tEnd);
            })
            .catch(() => {
              clearTimers();
              lockRef.current = false;
              setPortalState((s) => ({ ...s, active: false }));
              setErrorToast('Could not load the developer workspace. Staying on the design side.');
              setTimeout(() => setErrorToast(null), 4000);
            });
        }, 100);
        timersRef.current.push(tSwap);
        return;
      }

      // Full Portal Choreography v2 (2.40 s total per R8-5)
      setPortalState({
        active: true,
        direction,
        origin: resolvedOrigin,
        targetPath: resolvedTarget,
        reducedMotion: false,
        restoreScrollY: scrollToRestore,
      });

      // Check destination chunk readiness by warp peak (~1450ms, max 1500ms gate per §Z4 / R8-5), then swap & settle at 2400ms
      const readyWithTimeout = Promise.race([
        loadPromise,
        new Promise((_, reject) => setTimeout(() => reject(new Error('Dev chunk timeout')), 1500)),
      ]);

      const tSwap = setTimeout(() => {
        readyWithTimeout
          .then(() => {
            navigate(resolvedTarget);
            const tDone = setTimeout(() => {
              finishPortal(direction, scrollToRestore);
            }, 950);
            timersRef.current.push(tDone);
          })
          .catch(() => {
            clearTimers();
            lockRef.current = false;
            prevPathRef.current = location.pathname;
            applyRouteMeta(location.pathname);
            setPortalState((s) => ({ ...s, active: false }));
            setErrorToast('Could not load the developer workspace. Staying on the design side.');
            setTimeout(() => setErrorToast(null), 4500);
          });
      }, 1450);

      timersRef.current.push(tSwap);
    },
    [location.pathname, navigate, clearTimers, finishPortal]
  );

  // Detect browser Back/Forward (POP) crossing between Design and Dev sides (§X7)
  useEffect(() => {
    const prev = prevPathRef.current;
    const curr = location.pathname;
    if (prev === curr) return;

    const wasDev = prev === '/dev' || prev.startsWith('/dev/');
    const isNowDev = curr === '/dev' || curr.startsWith('/dev/');
    prevPathRef.current = curr;

    if (navigationType === 'POP' && wasDev !== isNowDev && !lockRef.current) {
      const direction = isNowDev ? 'to-dev' : 'to-design';
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      lockRef.current = true;

      setPortalState({
        active: true,
        direction,
        origin: { x: window.innerWidth / 2, y: window.innerHeight / 2 },
        targetPath: curr,
        reducedMotion: reduced,
        restoreScrollY: 0,
      });

      const dur = reduced ? 200 : 1200;
      const tid = setTimeout(() => {
        finishPortal(direction, 0);
      }, dur);
      timersRef.current.push(tid);
    }
  }, [location.pathname, navigationType, finishPortal]);

  // Global Escape listener while portal transition is active (§X7: instant skip at any ms)
  useEffect(() => {
    if (!portalState.active) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        skipPortal();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [portalState.active, skipPortal]);

  // Cleanup on unmount
  useEffect(() => clearTimers, [clearTimers]);

  // Dev-only deterministic portal timeline scrub (?portalDebug=1&dir=to-dev&t=750, stripped in prod §Z4)
  const debugPortal = (() => {
    if (!import.meta.env.DEV || typeof window === 'undefined') return null;
    try {
      const sp = new URLSearchParams(window.location.search);
      if (sp.get('portalDebug') !== '1') return null;
      const t = Number(sp.get('t') ?? '0');
      const dir = sp.get('dir') === 'to-design' ? 'to-design' : 'to-dev';
      return {
        direction: dir,
        timeMs: Number.isFinite(t) ? t : 0,
        origin: { x: Math.round(window.innerWidth * 0.8), y: Math.round(window.innerHeight * 0.4) },
      };
    } catch {
      return null;
    }
  })();

  return (
    <PortalContext.Provider value={{ triggerPortal, skipPortal, isPortalActive: portalState.active }}>
      {/* Live region announcing side transition to screen readers */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>

      {/* Wrapper draws slightly toward portal origin ONLY while actively transitioning
          (must NEVER set will-change-transform when idle, or it traps descendant position:fixed overlays) */}
      <div
        className={portalState.active && !portalState.reducedMotion ? 'transition-transform duration-300 will-change-transform' : undefined}
        style={
          portalState.active && !portalState.reducedMotion
            ? {
                transform: `scale(0.96) rotate(${portalState.direction === 'to-dev' ? '-1.2deg' : '1.2deg'})`,
                transformOrigin: `${portalState.origin.x}px ${portalState.origin.y}px`,
              }
            : undefined
        }
      >
        {children}
      </div>

      {/* Lazily mounted Portal Overlay (zero canvas overhead when idle) */}
      {(portalState.active || debugPortal) && (
        <Suspense fallback={null}>
          <PortalOverlay
            direction={debugPortal ? debugPortal.direction : portalState.direction}
            origin={debugPortal ? debugPortal.origin : portalState.origin}
            reducedMotion={portalState.reducedMotion}
            debugTimeMs={debugPortal ? debugPortal.timeMs : null}
            onSkip={skipPortal}
          />
        </Suspense>
      )}

      {/* Non-blocking failure toast if dev chunk fails within 1.5s */}
      {errorToast && (
        <div
          role="alert"
          className="fixed bottom-6 right-6 z-[11000] max-w-sm bg-[#121110] text-[#EEE7D7] border border-[#FF4F12] px-4 py-3 text-xs shadow-2xl"
        >
          {errorToast}
        </div>
      )}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  return useContext(PortalContext);
}
