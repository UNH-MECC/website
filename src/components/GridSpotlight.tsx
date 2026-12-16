import { useEffect, useRef, type JSX } from 'react';
import { VStack } from '@astryxdesign/core/VStack';
import '../styles/spotlight.css';

interface TrailStamp {
  x: number;
  y: number;
  createdAt: number;
}

const TRAIL_STAMP_COUNT = 28;
const STAMP_LIFETIME_MS = 1500;
const MIN_STAMP_DISTANCE_SQ = 16 * 16;
const MIN_STAMP_INTERVAL_MS = 28;

/**
 * Renders the React-managed left and right gutter grid spotlight layers with a
 * motion-only 1.5s time-decayed trail along the grid lines.
 */
export function GridSpotlight(): JSX.Element | null {
  const leftRef = useRef<HTMLElement | null>(null);
  const rightRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const leftEl = leftRef.current;
    const rightEl = rightRef.current;
    if (!leftEl || !rightEl) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
    const desktopWidthQuery = window.matchMedia('(min-width: 1120px)');

    const setOpacity = (value: '0' | '1') => {
      leftEl.style.setProperty('--trail-opacity', value);
      rightEl.style.setProperty('--trail-opacity', value);
    };

    let rafId = 0;
    let listenersAttached = false;
    let needsEntryStamp = true;
    let lastStampX = -999;
    let lastStampY = -999;
    let lastStampTime = -Infinity;
    const stamps: TrailStamp[] = [];

    const cancelPendingFrame = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const setSlotAlpha = (slot: number, alpha: number) => {
      const value = alpha.toFixed(3);
      leftEl.style.setProperty(`--ta${slot}`, value);
      rightEl.style.setProperty(`--ta${slot}`, value);
    };

    const setSlotPosition = (
      slot: number,
      x: number,
      y: number,
      rectLeft: number,
      rectTop: number,
      rightStart: number
    ) => {
      const ty = `${y - rectTop}px`;
      leftEl.style.setProperty(`--lx${slot}`, `${x - rectLeft}px`);
      leftEl.style.setProperty(`--ty${slot}`, ty);
      rightEl.style.setProperty(`--rx${slot}`, `${x - rightStart}px`);
      rightEl.style.setProperty(`--ty${slot}`, ty);
    };

    const setSlotRadius = (slot: number, radiusPx: number) => {
      const value = `${radiusPx.toFixed(1)}px`;
      leftEl.style.setProperty(`--tr${slot}`, value);
      rightEl.style.setProperty(`--tr${slot}`, value);
    };

    const clearAllImmediately = () => {
      needsEntryStamp = true;
      lastStampTime = -Infinity;
      stamps.length = 0;
      cancelPendingFrame();
      setOpacity('0');
      for (let slot = 0; slot < TRAIL_STAMP_COUNT; slot += 1) {
        setSlotAlpha(slot, 0);
      }
    };

    const isSpotlightDisabled = () =>
      reducedMotionQuery.matches ||
      coarsePointerQuery.matches ||
      !desktopWidthQuery.matches;

    const tick = (now: number) => {
      rafId = 0;
      if (isSpotlightDisabled() || !leftEl.isConnected || !rightEl.isConnected) {
        return;
      }

      const frame =
        leftEl.closest<HTMLElement>('.mecc-main-frame') ?? leftEl.parentElement;
      if (!frame || !frame.isConnected) {
        return;
      }

      // Drop stamps older than the 1.5s decay window (newest are at index 0).
      while (
        stamps.length > 0 &&
        now - stamps[stamps.length - 1].createdAt >= STAMP_LIFETIME_MS
      ) {
        stamps.pop();
      }

      const rect = frame.getBoundingClientRect();
      const rightStart = rect.left + rect.width / 2 + 520;

      for (let i = 0; i < TRAIL_STAMP_COUNT; i += 1) {
        const stamp = stamps[i];
        if (!stamp) {
          setSlotAlpha(i, 0);
          continue;
        }

        const age = Math.max(0, now - stamp.createdAt);
        const timeLife = Math.max(0, 1 - age / STAMP_LIFETIME_MS);
        const tailFade =
          i >= TRAIL_STAMP_COUNT - 10
            ? (TRAIL_STAMP_COUNT - i) / 10
            : 1;
        const life = timeLife * tailFade;
        const alpha = Math.pow(life, 2.4) * 0.68;
        const radius = 165 * Math.pow(life, 1.9);

        setSlotPosition(i, stamp.x, stamp.y, rect.left, rect.top, rightStart);
        setSlotRadius(i, radius);
        setSlotAlpha(i, alpha);
      }

      if (stamps.length > 0) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        setOpacity('0');
      }
    };

    const scheduleTick = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch' || isSpotlightDisabled()) {
        return;
      }

      const now = performance.now();
      const x = event.clientX;
      const y = event.clientY;
      const dx = x - lastStampX;
      const dy = y - lastStampY;

      if (
        !needsEntryStamp &&
        (dx * dx + dy * dy < MIN_STAMP_DISTANCE_SQ ||
          now - lastStampTime < MIN_STAMP_INTERVAL_MS)
      ) {
        return;
      }

      needsEntryStamp = false;
      lastStampX = x;
      lastStampY = y;
      lastStampTime = now;
      stamps.unshift({ x, y, createdAt: now });
      if (stamps.length > TRAIL_STAMP_COUNT) {
        stamps.length = TRAIL_STAMP_COUNT;
      }

      setOpacity('1');
      scheduleTick();
    };

    const handlePointerExit = () => {
      needsEntryStamp = true;
      if (stamps.length === 0) {
        setOpacity('0');
      }
    };

    const handleViewportChange = () => {
      if (!isSpotlightDisabled() && stamps.length > 0) {
        scheduleTick();
      }
    };

    const attachInteractionListeners = () => {
      if (listenersAttached) {
        return;
      }
      listenersAttached = true;
      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('scroll', handleViewportChange, { passive: true });
      window.addEventListener('resize', handleViewportChange, { passive: true });
      window.addEventListener('blur', handlePointerExit);
      document.documentElement.addEventListener('pointerleave', handlePointerExit, {
        passive: true,
      });
    };

    const detachInteractionListeners = () => {
      if (!listenersAttached) {
        return;
      }
      listenersAttached = false;
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('scroll', handleViewportChange);
      window.removeEventListener('resize', handleViewportChange);
      window.removeEventListener('blur', handlePointerExit);
      document.documentElement.removeEventListener('pointerleave', handlePointerExit);
    };

    const handlePreferenceChange = () => {
      if (isSpotlightDisabled()) {
        detachInteractionListeners();
        clearAllImmediately();
      } else {
        attachInteractionListeners();
      }
    };

    if (isSpotlightDisabled()) {
      setOpacity('0');
    } else {
      attachInteractionListeners();
    }

    reducedMotionQuery.addEventListener('change', handlePreferenceChange);
    coarsePointerQuery.addEventListener('change', handlePreferenceChange);
    desktopWidthQuery.addEventListener('change', handlePreferenceChange);

    return () => {
      cancelPendingFrame();
      detachInteractionListeners();
      reducedMotionQuery.removeEventListener('change', handlePreferenceChange);
      coarsePointerQuery.removeEventListener('change', handlePreferenceChange);
      desktopWidthQuery.removeEventListener('change', handlePreferenceChange);
    };
  }, []);

  return (
    <>
      <VStack
        ref={leftRef}
        gap={0}
        className="mecc-grid-trail mecc-grid-trail-left"
        aria-hidden="true"
      />
      <VStack
        ref={rightRef}
        gap={0}
        className="mecc-grid-trail mecc-grid-trail-right"
        aria-hidden="true"
      />
    </>
  );
}
