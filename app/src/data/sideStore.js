/**
 * Lightweight Side State Store (§X1, §X6, §X7)
 * Tracks 'design' | 'dev' side and remembers last design route & scroll position for return portal.
 */

let state = {
  side: 'design',
  lastDesignRoute: '/work',
  lastDesignScrollY: 0,
};

const listeners = new Set();

export function getSideState() {
  return state;
}

export function setSide(nextSide) {
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-side', nextSide);
  }
  if (state.side === nextSide) return;
  state = { ...state, side: nextSide };
  listeners.forEach((fn) => fn(state));
}

export function rememberDesignLocation(pathname, scrollY = 0) {
  if (!pathname || pathname === '/dev' || pathname.startsWith('/dev/')) return;
  state = {
    ...state,
    lastDesignRoute: pathname,
    lastDesignScrollY: scrollY,
  };
}

export function subscribeSide(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
