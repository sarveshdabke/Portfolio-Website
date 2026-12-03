// Global Store for Exclusive Tools (Move, Eyedropper, Pen) and Toggles (Grid)
// Listens to custom events and window key events for synchronization across components (§V4)

let activeTool = 'MOVE';
let gridState = {
  enabled: false,
  columns: 12,
  gutter: 16,
  margin: 24,
  opacity: 10, // percent
  baseline: false,
};

// Load session storage if available
if (typeof window !== 'undefined') {
  try {
    const saved = sessionStorage.getItem('portfolio_grid_settings');
    if (saved) {
      gridState = { ...gridState, ...JSON.parse(saved) };
    }
  } catch (e) {}
}

const listeners = new Set();

export function subscribeTools(callback) {
  listeners.add(callback);
  return () => listeners.delete(callback);
}

function notify() {
  listeners.forEach((cb) => cb({ activeTool, gridState }));
}

export function getToolState() {
  return { activeTool, gridState };
}

export function setActiveTool(tool) {
  activeTool = tool;
  notify();
}

export function toggleGrid(forcedState) {
  gridState.enabled = typeof forcedState === 'boolean' ? forcedState : !gridState.enabled;
  try {
    sessionStorage.setItem('portfolio_grid_settings', JSON.stringify(gridState));
  } catch (e) {}
  notify();
}

export function updateGridSettings(newSettings) {
  gridState = { ...gridState, ...newSettings };
  try {
    sessionStorage.setItem('portfolio_grid_settings', JSON.stringify(gridState));
  } catch (e) {}
  notify();
}
