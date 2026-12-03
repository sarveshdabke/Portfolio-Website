import React from 'react';
import { usePortal, prefetchDevWorkspace } from '../motion/PortalContext';

/**
 * CoinSwitch (§R6-7, §X7)
 * Two-faced circular coin icon (Paper+Orange vs Ink+Paper) that flips in 3D on hover/focus.
 * Triggers galaxy portal transition between Design Side and Dev Side.
 */
export default function CoinSwitch({
  targetSide = 'dev', // 'dev' | 'design'
  targetPath = null,
  variant = 'default', // 'default' | 'compact'
  onBeforeTrigger = null,
  className = '',
}) {
  const portal = usePortal();

  const label = targetSide === 'dev' ? 'Switch to dev side' : 'Switch to design side';
  const direction = targetSide === 'dev' ? 'to-dev' : 'to-design';

  const handlePrefetch = () => {
    if (targetSide === 'dev') {
      prefetchDevWorkspace().catch(() => {});
    }
  };

  const handleClick = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const origin = {
      x: Math.round(rect.left + rect.width / 2),
      y: Math.round(rect.top + rect.height / 2),
    };
    portal?.triggerPortal({
      targetPath: targetPath || (targetSide === 'dev' ? '/dev' : undefined),
      direction,
      origin,
      onBeforeStart: onBeforeTrigger,
    });
  };

  const isDarkTheme = targetSide === 'design';

  return (
    <button
      type="button"
      onClick={handleClick}
      onMouseEnter={handlePrefetch}
      onFocus={handlePrefetch}
      data-portal-trigger={direction}
      aria-label={label}
      className={`inline-flex items-center gap-2.5 min-h-[40px] px-4 py-2 font-semibold text-xs border transition-colors group cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4F12] ${
        isDarkTheme
          ? 'bg-[#211E1C] text-[#EEE7D7] border-[#EEE7D7]/25 hover:border-[#FF6B35] hover:text-[#FF6B35] rounded-[3px]'
          : 'bg-[#121110] text-[#EEE7D7] border-[#121110] hover:bg-[#FF4F12] hover:border-[#FF4F12] hover:text-white'
      } ${variant === 'compact' ? 'min-h-[34px] px-3 py-1.5' : ''} ${className}`}
    >
      {/* Two-faced coin flipping 180deg on Y axis on hover/focus */}
      <span
        className="relative w-5 h-5 rounded-full border border-current/40 overflow-hidden inline-flex shrink-0 transition-transform duration-500 group-hover:[transform:rotateY(180deg)] group-focus-visible:[transform:rotateY(180deg)]"
        style={{ transformStyle: 'preserve-3d' }}
        aria-hidden="true"
      >
        <span className="w-1/2 h-full bg-[#EEE7D7]" />
        <span className="w-1/2 h-full bg-[#FF4F12]" />
      </span>
      <span>{label}</span>
    </button>
  );
}
