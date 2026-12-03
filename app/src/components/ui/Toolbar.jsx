import React, { useState, useEffect, useRef } from 'react';
import { GLYPHS } from '../ui/ToolGlyphs';
import {
  subscribeTools,
  getToolState,
  setActiveTool,
  toggleGrid,
  updateGridSettings,
} from '../../data/toolsStore';

/**
 * Redesigned Designer Tools Dock (§R4-2, §R4-3, §V4)
 * - Fixed bottom-left (24px margin, never covers hero title/paragraph).
 * - Closed state: 48px tactile button with visible toolbox icon + "Tools" label (12px, AA contrast).
 * - First-visit hint: "Design tools: pick a colour, draw, show the grid" (persists with localStorage).
 * - Open state: Clear panel with icon + name + 1-line description.
 *   - Move: "Normal browsing."
 *   - Eyedropper: "Pick any colour on the page and copy its hex." (with feature detection)
 *   - Pen: "Draw on the page. Esc clears it."
 *   - Grid: "Show the layout grid." (independent toggle + adjustment popover)
 * - Exclusive tools: Move, Eyedropper, Pen.
 * - Toggle: Grid. Turning Grid on NEVER resets the active tool.
 */
export default function Toolbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [toolState, setToolState] = useState(getToolState);
  const [copiedColor, setCopiedColor] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [showGridOptions, setShowGridOptions] = useState(false);

  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const fadeTimeout = useRef(null);

  // Subscribe to toolsStore
  useEffect(() => {
    return subscribeTools(setToolState);
  }, []);

  // First-visit hint check
  useEffect(() => {
    try {
      const visited = localStorage.getItem('portfolio_tools_hint_seen');
      const isReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (!visited && !isReduced) {
        setShowHint(true);
        const timer = setTimeout(() => {
          setShowHint(false);
          localStorage.setItem('portfolio_tools_hint_seen', 'true');
        }, 6500);
        return () => clearTimeout(timer);
      }
    } catch (e) {}
  }, []);

  const dismissHint = () => {
    setShowHint(false);
    try {
      localStorage.setItem('portfolio_tools_hint_seen', 'true');
    } catch (e) {}
  };

  // Keyboard shortcut listener (Esc closes panel/pen; G toggles grid)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) return;

      if (e.key === 'Escape') {
        if (toolState.activeTool === 'PEN') {
          clearCanvas();
          setActiveTool('MOVE');
        }
        if (isOpen) setIsOpen(false);
        if (showGridOptions) setShowGridOptions(false);
      }

      if (e.key === 'g' || e.key === 'G') {
        toggleGrid();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [toolState.activeTool, isOpen, showGridOptions]);

  // Pen canvas resize
  useEffect(() => {
    const resizeCanvas = () => {
      if (canvasRef.current) {
        canvasRef.current.width = window.innerWidth;
        canvasRef.current.height = window.innerHeight;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, []);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx?.clearRect(0, 0, canvas.width, canvas.height);
  };

  // Tool Handlers
  const handleExclusiveTool = async (tool) => {
    dismissHint();
    if (tool === 'EYEDROPPER') {
      if (typeof window !== 'undefined' && 'EyeDropper' in window) {
        try {
          const eyeDropper = new window.EyeDropper();
          const result = await eyeDropper.open();
          if (result?.sRGBHex) {
            await navigator.clipboard.writeText(result.sRGBHex);
            setCopiedColor(result.sRGBHex);
            setTimeout(() => setCopiedColor(null), 3000);
          }
        } catch (err) {}
      }
      return;
    }

    if (toolState.activeTool === tool) {
      setActiveTool('MOVE');
    } else {
      setActiveTool(tool);
    }
  };

  // Pen Drawing
  const startDrawing = (e) => {
    if (toolState.activeTool !== 'PEN') return;
    isDrawing.current = true;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#FF4F12';
    ctx.beginPath();
    ctx.moveTo(e.clientX, e.clientY);
    if (fadeTimeout.current) clearTimeout(fadeTimeout.current);
  };

  const draw = (e) => {
    if (!isDrawing.current || toolState.activeTool !== 'PEN') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    ctx.lineTo(e.clientX, e.clientY);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing.current || toolState.activeTool !== 'PEN') return;
    isDrawing.current = false;
    fadeTimeout.current = setTimeout(() => {
      clearCanvas();
      setActiveTool('MOVE');
    }, 4000);
  };

  const hasEyeDropper = typeof window !== 'undefined' && 'EyeDropper' in window;

  return (
    <>
      {/* Pen Annotation Canvas Layer (§R3-9, §R4-2) */}
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        className={`fixed inset-0 z-[9985] ${
          toolState.activeTool === 'PEN'
            ? 'pointer-events-auto cursor-crosshair'
            : 'pointer-events-none'
        }`}
        style={{
          display: toolState.activeTool === 'PEN' || isDrawing.current ? 'block' : 'none',
        }}
      />

      {/* Dock Container - Bottom-Left with 24px margin (§R4-2) */}
      <aside
        aria-label="Design tools dock"
        className="hidden lg:flex fixed left-6 bottom-6 z-[9980] flex-col items-start select-none"
      >
        {/* First-Visit Tooltip / Hint */}
        {showHint && !isOpen && (
          <div className="mb-2 bg-[#121110] text-[#EEE7D7] border border-[var(--color-signal)] px-3 py-2 text-xs font-mono shadow-2xl flex items-center gap-3 animate-fade-in">
            <span>Design tools: pick a colour, draw, show the grid</span>
            <button
              onClick={dismissHint}
              className="text-[var(--color-signal)] hover:text-white font-bold ml-1"
            >
              ✕
            </button>
          </div>
        )}

        {/* Expanded Tools Panel */}
        {isOpen && (
          <div className="mb-3 bg-[#121110] text-[#EEE7D7] border border-white/20 shadow-2xl p-3 w-72 backdrop-blur-md">
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-white/10 text-xs text-[var(--color-signal)] font-bold">
              <span>Design tools</span>
              <button
                onClick={() => setIsOpen(false)}
                className="hover:text-white"
                title="Close (Esc)"
              >
                ✕
              </button>
            </div>

            <div className="space-y-1.5">
              {/* 1. Move */}
              <button
                type="button"
                onClick={() => handleExclusiveTool('MOVE')}
                className={`w-full flex items-start gap-2.5 p-2 text-left transition-colors ${
                  toolState.activeTool === 'MOVE'
                    ? 'bg-white/15 text-white border-l-2 border-[var(--color-signal)]'
                    : 'hover:bg-white/5 text-[#EEE7D7]/80'
                }`}
              >
                <span className="mt-0.5">{GLYPHS.MOVE}</span>
                <div>
                  <div className="text-xs font-semibold">Move</div>
                  <div className="text-[11px] opacity-70">Normal browsing & selection.</div>
                </div>
              </button>

              {/* 2. Eyedropper (Feature detected) */}
              {hasEyeDropper && (
                <button
                  type="button"
                  onClick={() => handleExclusiveTool('EYEDROPPER')}
                  className="w-full flex items-start gap-2.5 p-2 text-left hover:bg-white/5 text-[#EEE7D7]/80 transition-colors"
                >
                  <span className="mt-0.5">{GLYPHS.EYEDROPPER}</span>
                  <div>
                    <div className="text-xs font-semibold">Eyedropper</div>
                    <div className="text-[11px] opacity-70">Sample screen colour & copy hex.</div>
                  </div>
                </button>
              )}

              {/* 3. Pen */}
              <button
                type="button"
                onClick={() => handleExclusiveTool('PEN')}
                className={`w-full flex items-start gap-2.5 p-2 text-left transition-colors ${
                  toolState.activeTool === 'PEN'
                    ? 'bg-white/15 text-white border-l-2 border-[var(--color-signal)]'
                    : 'hover:bg-white/5 text-[#EEE7D7]/80'
                }`}
              >
                <span className="mt-0.5">{GLYPHS.PEN}</span>
                <div>
                  <div className="text-xs font-semibold">Pen</div>
                  <div className="text-[11px] opacity-70">Draw live sketches. Esc clears it.</div>
                </div>
              </button>

              {/* 4. Grid (Independent Toggle + Settings) */}
              <div
                className={`w-full p-2 border-t border-white/10 pt-2.5 ${
                  toolState.gridState.enabled ? 'bg-white/10' : ''
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {GLYPHS.FRAME}
                    <div>
                      <div className="text-xs font-semibold">Grid (G)</div>
                      <div className="text-[11px] opacity-70">12-column layout guide</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowGridOptions((p) => !p)}
                      title="Adjust grid options"
                      className="text-[10px] px-1.5 py-0.5 border border-white/20 hover:border-white"
                    >
                      ⚙
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleGrid()}
                      className={`text-[10px] font-bold px-2 py-0.5 tracking-wider ${
                        toolState.gridState.enabled
                          ? 'bg-[var(--color-signal)] text-white'
                          : 'bg-white/20 text-[#EEE7D7]'
                      }`}
                    >
                      {toolState.gridState.enabled ? 'ON' : 'OFF'}
                    </button>
                  </div>
                </div>

                {/* Grid Adjustments Popover (§R4-3) */}
                {showGridOptions && (
                  <div className="mt-2.5 pt-2 border-t border-white/10 space-y-2 text-[10px]">
                    <div className="flex items-center justify-between">
                      <span>Columns:</span>
                      <div className="flex gap-1">
                        {[4, 6, 8, 12].map((col) => (
                          <button
                            key={col}
                            onClick={() => updateGridSettings({ columns: col })}
                            className={`px-1.5 py-0.5 border ${
                              toolState.gridState.columns === col
                                ? 'bg-[var(--color-signal)] text-white border-[var(--color-signal)]'
                                : 'border-white/20 hover:border-white'
                            }`}
                          >
                            {col}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>Opacity:</span>
                      <input
                        type="range"
                        min="5"
                        max="30"
                        value={toolState.gridState.opacity}
                        onChange={(e) => updateGridSettings({ opacity: Number(e.target.value) })}
                        className="w-24 accent-[var(--color-signal)]"
                      />
                      <span>{toolState.gridState.opacity}%</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span>8px Baseline:</span>
                      <button
                        onClick={() =>
                          updateGridSettings({ baseline: !toolState.gridState.baseline })
                        }
                        className={`px-2 py-0.5 border ${
                          toolState.gridState.baseline
                            ? 'bg-[var(--color-signal)] text-white border-[var(--color-signal)]'
                            : 'border-white/20'
                        }`}
                      >
                        {toolState.gridState.baseline ? 'ON' : 'OFF'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Closed Dock Button (§R4-2): Clear 48px tactile button with Toolbox Icon & "Tools" Label */}
        <button
          type="button"
          onClick={() => {
            setIsOpen((prev) => !prev);
            dismissHint();
          }}
          aria-expanded={isOpen}
          aria-label="Open design tools"
          className="h-12 px-4 bg-[#121110] text-[#EEE7D7] border border-white/25 shadow-xl hover:border-[var(--color-signal)] hover:text-white flex items-center gap-2.5 transition-all duration-200 group focus:outline-none focus:ring-2 focus:ring-[var(--color-signal)]"
        >
          {/* Custom Toolbox Drafting Icon */}
          <span className="text-[var(--color-signal)] group-hover:scale-110 transition-transform">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square">
              <rect x="2" y="7" width="20" height="14" rx="1" />
              <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
              <line x1="12" y1="12" x2="12" y2="12.01" strokeWidth="3" />
            </svg>
          </span>
          <span className="text-xs font-semibold">
            {isOpen ? 'Close' : 'Tools'}
          </span>
          {toolState.gridState.enabled && (
            <span className="w-1.5 h-1.5 bg-[var(--color-signal)] rounded-full animate-pulse" title="Grid active" />
          )}
        </button>

        {/* Copied Hex Toast */}
        {copiedColor && (
          <div className="absolute left-32 bottom-2 bg-[var(--color-signal)] text-white text-xs px-3 py-1 shadow-2xl font-semibold whitespace-nowrap">
            Copied <span className="font-mono">{copiedColor}</span>
          </div>
        )}
      </aside>
    </>
  );
}
