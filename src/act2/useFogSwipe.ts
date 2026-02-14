import type { PointerEvent as ReactPointerEvent } from "react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createAct2Controller } from "./act2Controller";
import { applyFogTexture } from "./fogTexture";
import { createProgressEstimator } from "./progressEstimator";

type UseFogSwipeArgs = {
  onComplete: () => void;
};

type Point = {
  x: number;
  y: number;
};

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function pressureScale(pressure: number): number {
  return clamp(0.85 + pressure * 0.35, 0.85, 1.2);
}

export function useFogSwipe({ onComplete }: UseFogSwipeArgs) {
  const frameRef = useRef<HTMLDivElement>(null);
  const fogCanvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const estimatorRef = useRef(createProgressEstimator());
  const controllerRef = useRef(createAct2Controller());

  const [reveal, setReveal] = useState(0);
  const [hasFirstStroke, setHasFirstStroke] = useState(false);
  const [petalBurst, setPetalBurst] = useState(false);
  const [showSkip, setShowSkip] = useState(false);
  const [isDissolving, setIsDissolving] = useState(false);
  const [showMicrocopy, setShowMicrocopy] = useState(false);

  const drawingRef = useRef(false);
  const inputLockedRef = useRef(false);
  const activePointerRef = useRef<number | null>(null);
  const lastPointRef = useRef<Point | null>(null);
  const dprRef = useRef(0);
  const cssSizeRef = useRef({ w: 0, h: 0 });

  const estimateTimerRef = useRef<number | null>(null);
  const inactivityTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);
  const completionTimersRef = useRef<number[]>([]);

  const lastProgressPublishRef = useRef({ ts: 0, value: 0 });
  const completionFiredRef = useRef(false);

  const clearCompletionTimers = useCallback(() => {
    completionTimersRef.current.forEach((id) => window.clearTimeout(id));
    completionTimersRef.current = [];
  }, []);

  const resetInactivityTimer = useCallback(() => {
    if (inactivityTimerRef.current !== null) {
      window.clearTimeout(inactivityTimerRef.current);
    }
    setShowSkip(false);
    inactivityTimerRef.current = window.setTimeout(() => {
      if (!controllerRef.current.completed) {
        setShowSkip(true);
      }
    }, 8000);
  }, []);

  const getBaseRadius = useCallback(() => {
    const isMobile = window.matchMedia("(max-width: 768px)").matches;
    return isMobile ? 42 : 34;
  }, []);

  const stamp = useCallback((ctx: CanvasRenderingContext2D, x: number, y: number, radius: number) => {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, "rgba(0, 0, 0, 0.26)");
    gradient.addColorStop(0.45, "rgba(0, 0, 0, 0.16)");
    gradient.addColorStop(0.8, "rgba(0, 0, 0, 0.08)");
    gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  const ensureCanvasSize = useCallback((preserveFog: boolean) => {
    const canvas = fogCanvasRef.current;
    const frame = frameRef.current;
    if (!canvas || !frame) {
      return;
    }

    const rect = frame.getBoundingClientRect();
    const cssW = Math.max(1, Math.round(rect.width));
    const cssH = Math.max(1, Math.round(rect.height));
    const dpr = Math.max(1, window.devicePixelRatio || 1);

    const unchanged = cssW === cssSizeRef.current.w && cssH === cssSizeRef.current.h && dpr === dprRef.current;
    if (unchanged) {
      return;
    }

    let snapshot: HTMLCanvasElement | null = null;
    if (preserveFog && canvas.width > 0 && canvas.height > 0) {
      snapshot = document.createElement("canvas");
      snapshot.width = canvas.width;
      snapshot.height = canvas.height;
      const snapCtx = snapshot.getContext("2d");
      if (snapCtx) {
        snapCtx.drawImage(canvas, 0, 0);
      }
    }

    canvas.width = Math.max(1, Math.round(cssW * dpr));
    canvas.height = Math.max(1, Math.round(cssH * dpr));
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return;
    }

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = "source-over";

    if (snapshot) {
      ctx.clearRect(0, 0, cssW, cssH);
      ctx.drawImage(snapshot, 0, 0, cssW, cssH);
    } else {
      applyFogTexture(ctx, cssW, cssH);
    }

    ctxRef.current = ctx;
    dprRef.current = dpr;
    cssSizeRef.current = { w: cssW, h: cssH };
  }, []);

  const publishProgress = useCallback((p: number) => {
    const now = performance.now();
    const last = lastProgressPublishRef.current;
    const cadence = now - last.ts >= 125;
    const meaningfulDiff = Math.abs(p - last.value) >= 0.01;
    const maxWaitElapsed = now - last.ts >= 250;

    if (cadence && (meaningfulDiff || maxWaitElapsed)) {
      lastProgressPublishRef.current = { ts: now, value: p };
      setReveal(clamp(p / 0.4, 0, 1));
    }
  }, []);

  const runCompletionSequence = useCallback(() => {
    if (completionFiredRef.current) {
      return;
    }

    completionFiredRef.current = true;
    controllerRef.current.complete();
    inputLockedRef.current = true;
    drawingRef.current = false;
    activePointerRef.current = null;
    lastPointRef.current = null;

    setReveal(1);
    setShowSkip(false);
    setIsDissolving(true);

    const microcopyIn = window.setTimeout(() => {
      setShowMicrocopy(true);
    }, 200);
    const microcopyOut = window.setTimeout(() => {
      setShowMicrocopy(false);
    }, 700);
    const finish = window.setTimeout(() => {
      console.log("Act 2 complete; transition to Act 3");
      onComplete();
    }, 1200);

    completionTimersRef.current.push(microcopyIn, microcopyOut, finish);
  }, [onComplete]);

  const drawInterpolated = useCallback(
    (to: Point, pressure: number) => {
      const ctx = ctxRef.current;
      const last = lastPointRef.current;
      if (!ctx || !last) {
        return;
      }

      const baseRadius = getBaseRadius();
      const radius = baseRadius * pressureScale(pressure);
      const spacing = Math.max(1.5, radius * 0.3);
      const dx = to.x - last.x;
      const dy = to.y - last.y;
      const dist = Math.hypot(dx, dy);
      const steps = Math.max(1, Math.ceil(dist / spacing));

      ctx.save();
      ctx.globalCompositeOperation = "destination-out";
      ctx.globalAlpha = 0.48;
      for (let i = 1; i <= steps; i += 1) {
        const t = i / steps;
        stamp(ctx, last.x + dx * t, last.y + dy * t, radius);
      }
      ctx.restore();

      lastPointRef.current = to;
    },
    [getBaseRadius, stamp],
  );

  const startPetalBurst = useCallback(() => {
    setPetalBurst(true);
    if (burstTimerRef.current !== null) {
      window.clearTimeout(burstTimerRef.current);
    }
    burstTimerRef.current = window.setTimeout(() => {
      setPetalBurst(false);
    }, 1000);
  }, []);

  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (inputLockedRef.current) {
        return;
      }

      resetInactivityTimer();
      const canvas = fogCanvasRef.current;
      if (!canvas) {
        return;
      }

      if (!controllerRef.current.hasStarted) {
        controllerRef.current.start();
      }

      if (!controllerRef.current.hasFirstStroke) {
        controllerRef.current.hasFirstStroke = true;
        setHasFirstStroke(true);
        startPetalBurst();
      }

      canvas.setPointerCapture(event.pointerId);
      drawingRef.current = true;
      activePointerRef.current = event.pointerId;

      const rect = canvas.getBoundingClientRect();
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top };
      lastPointRef.current = point;
      drawInterpolated(point, event.pressure > 0 ? event.pressure : 0.5);
    },
    [drawInterpolated, resetInactivityTimer, startPetalBurst],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (!drawingRef.current || inputLockedRef.current || activePointerRef.current !== event.pointerId) {
        return;
      }

      resetInactivityTimer();
      const canvas = fogCanvasRef.current;
      if (!canvas) {
        return;
      }

      const rect = canvas.getBoundingClientRect();
      drawInterpolated(
        { x: event.clientX - rect.left, y: event.clientY - rect.top },
        event.pressure > 0 ? event.pressure : 0.5,
      );
    },
    [drawInterpolated, resetInactivityTimer],
  );

  const endStroke = useCallback((event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = fogCanvasRef.current;
    if (canvas && canvas.hasPointerCapture(event.pointerId)) {
      canvas.releasePointerCapture(event.pointerId);
    }
    drawingRef.current = false;
    activePointerRef.current = null;
    lastPointRef.current = null;
  }, []);

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (activePointerRef.current === event.pointerId) {
        endStroke(event);
      }
    },
    [endStroke],
  );

  const onPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLCanvasElement>) => {
      if (activePointerRef.current === event.pointerId) {
        endStroke(event);
      }
    },
    [endStroke],
  );

  const forceComplete = useCallback(() => {
    runCompletionSequence();
  }, [runCompletionSequence]);

  useEffect(() => {
    ensureCanvasSize(false);
    resetInactivityTimer();

    const onResize = () => {
      ensureCanvasSize(true);
    };

    window.addEventListener("resize", onResize);

    estimateTimerRef.current = window.setInterval(() => {
      if (controllerRef.current.completed) {
        return;
      }

      const canvas = fogCanvasRef.current;
      if (!canvas) {
        return;
      }

      const progress = estimatorRef.current.estimate(canvas);
      controllerRef.current.setClearedPercent(progress);
      publishProgress(progress);

      if (progress >= 0.4) {
        runCompletionSequence();
      }
    }, 200);

    return () => {
      window.removeEventListener("resize", onResize);
      if (estimateTimerRef.current !== null) {
        window.clearInterval(estimateTimerRef.current);
      }
      if (inactivityTimerRef.current !== null) {
        window.clearTimeout(inactivityTimerRef.current);
      }
      if (burstTimerRef.current !== null) {
        window.clearTimeout(burstTimerRef.current);
      }
      clearCompletionTimers();
    };
  }, [clearCompletionTimers, ensureCanvasSize, publishProgress, resetInactivityTimer, runCompletionSequence]);

  const petals = useMemo(
    () => [
      { left: 8, delay: 0 },
      { left: 16, delay: 80 },
      { left: 24, delay: 160 },
      { left: 33, delay: 240 },
      { left: 41, delay: 120 },
      { left: 53, delay: 210 },
      { left: 65, delay: 40 },
      { left: 77, delay: 140 },
      { left: 86, delay: 280 },
    ],
    [],
  );

  return {
    frameRef,
    fogCanvasRef,
    reveal,
    hasFirstStroke,
    showSkip,
    isDissolving,
    showMicrocopy,
    petalBurst,
    petals,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerCancel,
    forceComplete,
  };
}
