import { useEffect, useRef, type JSX } from 'react';
import '../styles/spotlight.css';

interface TrailStamp {
  frameX: number;
  frameY: number;
  createdAt: number;
}

const STAMP_LIFETIME_MS = 1800;
const MIN_STAMP_DISTANCE = 18;
const MIN_STAMP_DISTANCE_SQ = MIN_STAMP_DISTANCE * MIN_STAMP_DISTANCE;
const MAX_STAMP_STEP = 28;
const MAX_INTERPOLATE_DISTANCE = 480;
const MAX_INTERPOLATED_STAMPS = 10;
const MAX_STAMPS = 400;
const BASE_GRID_STEP = 28;
const FALLBACK_GRID_SPOT_COLOR = 'rgba(255, 255, 255, 0.11)';

function readGridSpotColor(): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue('--gutter-grid-spot')
    .trim();
  return value || FALLBACK_GRID_SPOT_COLOR;
}

function clearCanvas(canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D): void {
  if (canvas.width === 0 || canvas.height === 0) {
    return;
  }
  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.restore();
}

/**
 * Renders the React-managed left and right canvas gutter grid spotlight layers
 * with a motion-only 1.8s time-decayed trail along the grid lines.
 */
export function GridSpotlight(): JSX.Element | null {
  const leftRef = useRef<HTMLCanvasElement | null>(null);
  const rightRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const leftCanvas = leftRef.current;
    const rightCanvas = rightRef.current;
    if (!leftCanvas || !rightCanvas) {
      return;
    }

    const leftCtx = leftCanvas.getContext('2d');
    const rightCtx = rightCanvas.getContext('2d');
    if (!leftCtx || !rightCtx) {
      return;
    }

    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const coarsePointerQuery = window.matchMedia('(pointer: coarse)');
    const desktopWidthQuery = window.matchMedia('(min-width: 1120px)');

    let gridSpotColor = readGridSpotColor();
    let gridStep = BASE_GRID_STEP;
    const themeObserver = new MutationObserver(() => {
      gridSpotColor = readGridSpotColor();
      if (!isSpotlightDisabled() && stamps.length > 0) {
        scheduleTick();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    });

    let rafId = 0;
    let listenersAttached = false;
    let needsEntryStamp = true;
    let lastStampX = -999;
    let lastStampY = -999;
    let lastStampTime = -Infinity;
    const stamps: TrailStamp[] = [];

    const getFrame = () =>
      leftCanvas.closest<HTMLElement>('.mecc-main-frame') ?? leftCanvas.parentElement;

    const syncGridStep = () => {
      const frame = getFrame();
      if (!frame) {
        return;
      }
      const height = frame.getBoundingClientRect().height;
      if (height <= 0) {
        return;
      }
      const rows = Math.max(1, Math.floor(height / BASE_GRID_STEP));
      gridStep = height / rows;
      frame.style.setProperty('--gutter-grid-step', `${gridStep}px`);
    };

    syncGridStep();
    const frameEl = getFrame();
    const frameResizeObserver =
      frameEl && typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            syncGridStep();
            if (!isSpotlightDisabled() && stamps.length > 0) {
              scheduleTick();
            }
          })
        : null;
    if (frameResizeObserver && frameEl) {
      frameResizeObserver.observe(frameEl);
    }

    const cancelPendingFrame = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const clearAllImmediately = () => {
      needsEntryStamp = true;
      lastStampTime = -Infinity;
      stamps.length = 0;
      cancelPendingFrame();
      clearCanvas(leftCanvas, leftCtx);
      clearCanvas(rightCanvas, rightCtx);
    };

    const isSpotlightDisabled = () =>
      reducedMotionQuery.matches ||
      coarsePointerQuery.matches ||
      !desktopWidthQuery.matches;

    const renderGutter = (
      canvas: HTMLCanvasElement,
      ctx: CanvasRenderingContext2D,
      dpr: number,
      clipTop: number,
      clipBottom: number,
      frameTop: number,
      xOffset: number,
      isLeft: boolean,
      now: number
    ) => {
      const canvasRect = canvas.getBoundingClientRect();
      const gutterWidth = canvasRect.width;
      const gutterHeight = canvasRect.height;
      if (gutterWidth <= 0 || gutterHeight <= 0 || clipBottom <= clipTop) {
        return;
      }

      const targetWidth = Math.round(gutterWidth * dpr);
      const targetHeight = Math.round(gutterHeight * dpr);
      if (canvas.width !== targetWidth || canvas.height !== targetHeight) {
        canvas.width = targetWidth;
        canvas.height = targetHeight;
      }

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.beginPath();
      ctx.rect(0, clipTop, gutterWidth, clipBottom - clipTop);
      ctx.clip();
      ctx.globalCompositeOperation = 'source-over';

      let drewStamp = false;
      for (const stamp of stamps) {
        const age = Math.max(0, now - stamp.createdAt);
        const progress = Math.min(1, age / STAMP_LIFETIME_MS);
        const timeLife = 1 - progress;
        const alpha = 0.62 * Math.exp(-3.0 * progress) * timeLife;
        const radius = 165 * (0.4 + 0.6 * Math.pow(timeLife, 1.4));

        if (alpha <= 0 || radius <= 0) {
          continue;
        }

        const localX = stamp.frameX - xOffset;
        const localY = stamp.frameY + frameTop;

        if (
          localX + radius < 0 ||
          localX - radius > gutterWidth ||
          localY + radius < clipTop ||
          localY - radius > clipBottom
        ) {
          continue;
        }

        const gradient = ctx.createRadialGradient(
          localX,
          localY,
          0,
          localX,
          localY,
          radius
        );
        gradient.addColorStop(0, `rgba(0, 0, 0, ${alpha})`);
        gradient.addColorStop(0.72, 'rgba(0, 0, 0, 0)');
        gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = gradient;
        ctx.fillRect(localX - radius, localY - radius, radius * 2, radius * 2);
        drewStamp = true;
      }

      if (drewStamp) {
        // Combine all grid lines into one path so source-in clips them to the
        // radial masks in a single pass without darkening intersections.
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = gridSpotColor;
        ctx.beginPath();

        if (isLeft) {
          for (let x = gutterWidth - gridStep; x >= 0; x -= gridStep) {
            ctx.rect(x, clipTop, 1, clipBottom - clipTop);
          }
        } else {
          for (let x = 0; x < gutterWidth; x += gridStep) {
            ctx.rect(x, clipTop, 1, clipBottom - clipTop);
          }
        }

        const firstY =
          frameTop + Math.floor((clipTop - frameTop) / gridStep) * gridStep;
        for (let y = firstY; y <= clipBottom; y += gridStep) {
          ctx.rect(0, y, gutterWidth, 1);
        }

        ctx.fill();
      }

      ctx.restore();
    };

    const tick = (now: number) => {
      rafId = 0;
      if (
        isSpotlightDisabled() ||
        !leftCanvas.isConnected ||
        !rightCanvas.isConnected
      ) {
        return;
      }

      const frame = getFrame();
      if (!frame || !frame.isConnected) {
        return;
      }

      // Drop stamps older than the 1.8s decay window (newest are at index 0).
      while (
        stamps.length > 0 &&
        now - stamps[stamps.length - 1].createdAt >= STAMP_LIFETIME_MS
      ) {
        stamps.pop();
      }

      clearCanvas(leftCanvas, leftCtx);
      clearCanvas(rightCanvas, rightCtx);

      if (stamps.length === 0) {
        return;
      }

      const rect = frame.getBoundingClientRect();
      const clipTop = Math.max(0, rect.top);
      const clipBottom = Math.min(window.innerHeight, rect.bottom);

      if (clipBottom > clipTop) {
        const dpr = window.devicePixelRatio || 1;
        const rightStartOffset = rect.width / 2 + 520;

        renderGutter(
          leftCanvas,
          leftCtx,
          dpr,
          clipTop,
          clipBottom,
          rect.top,
          0,
          true,
          now
        );
        renderGutter(
          rightCanvas,
          rightCtx,
          dpr,
          clipTop,
          clipBottom,
          rect.top,
          rightStartOffset,
          false,
          now
        );
      }

      rafId = window.requestAnimationFrame(tick);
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

      const frame = getFrame();
      if (!frame || !frame.isConnected) {
        return;
      }

      const rect = frame.getBoundingClientRect();
      const now = performance.now();
      const samples =
        typeof event.getCoalescedEvents === 'function' ? event.getCoalescedEvents() : [];
      const pointerSamples = samples.length > 0 ? samples : [event];
      let addedStamp = false;

      for (const sample of pointerSamples) {
        const frameX = sample.clientX - rect.left;
        const frameY = sample.clientY - rect.top;

        if (needsEntryStamp) {
          stamps.unshift({ frameX, frameY, createdAt: now });
          needsEntryStamp = false;
          lastStampX = frameX;
          lastStampY = frameY;
          lastStampTime = now;
          addedStamp = true;
          continue;
        }

        const dx = frameX - lastStampX;
        const dy = frameY - lastStampY;
        const distSq = dx * dx + dy * dy;

        if (distSq < MIN_STAMP_DISTANCE_SQ) {
          continue;
        }

        const dist = Math.sqrt(distSq);
        if (dist > MAX_STAMP_STEP && dist <= MAX_INTERPOLATE_DISTANCE) {
          const steps = Math.min(MAX_INTERPOLATED_STAMPS, Math.ceil(dist / MAX_STAMP_STEP));
          const span = Number.isFinite(lastStampTime)
            ? Math.min(Math.max(0, now - lastStampTime), 48)
            : 0;
          const startTime = now - span;
          for (let s = 1; s <= steps; s += 1) {
            const ix = lastStampX + (dx * s) / steps;
            const iy = lastStampY + (dy * s) / steps;
            const it = startTime + (span * s) / steps;
            stamps.unshift({ frameX: ix, frameY: iy, createdAt: it });
          }
        } else {
          stamps.unshift({ frameX, frameY, createdAt: now });
        }

        lastStampX = frameX;
        lastStampY = frameY;
        lastStampTime = now;
        addedStamp = true;
      }

      if (!addedStamp) {
        return;
      }

      if (stamps.length > MAX_STAMPS) {
        stamps.length = MAX_STAMPS;
      }

      scheduleTick();
    };

    const handlePointerExit = () => {
      needsEntryStamp = true;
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

    if (!isSpotlightDisabled()) {
      attachInteractionListeners();
    }

    reducedMotionQuery.addEventListener('change', handlePreferenceChange);
    coarsePointerQuery.addEventListener('change', handlePreferenceChange);
    desktopWidthQuery.addEventListener('change', handlePreferenceChange);

    return () => {
      cancelPendingFrame();
      detachInteractionListeners();
      themeObserver.disconnect();
      frameResizeObserver?.disconnect();
      reducedMotionQuery.removeEventListener('change', handlePreferenceChange);
      coarsePointerQuery.removeEventListener('change', handlePreferenceChange);
      desktopWidthQuery.removeEventListener('change', handlePreferenceChange);
    };
  }, []);

  return (
    <>
      <canvas
        ref={leftRef}
        className="mecc-grid-trail mecc-grid-trail-left"
        aria-hidden="true"
      />
      <canvas
        ref={rightRef}
        className="mecc-grid-trail mecc-grid-trail-right"
        aria-hidden="true"
      />
    </>
  );
}
