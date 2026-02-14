import type { KeyboardEvent, PointerEvent, RefObject } from "react";
import { useCallback, useEffect, useRef } from "react";

type UseHoldProgressArgs = {
  duration: number;
  elementRef: RefObject<HTMLElement>;
  onStart?: () => void;
  onComplete: () => void;
  onProgress?: (value: number) => void;
};

export function useHoldProgress({
  duration,
  elementRef,
  onStart,
  onComplete,
  onProgress,
}: UseHoldProgressArgs) {
  const rafRef = useRef<number | null>(null);
  const startTsRef = useRef(0);
  const activeRef = useRef(false);
  const completeRef = useRef(false);
  const pointerIdRef = useRef<number | null>(null);
  const keyModeRef = useRef(false);
  const progressRef = useRef(0);

  const applyProgress = useCallback(
    (value: number) => {
      const el = elementRef.current;
      progressRef.current = value;
      onProgress?.(value);
      if (!el) {
        return;
      }
      el.style.setProperty("--progress", String(value));
      if (value >= 0.6) {
        el.dataset.petalsActive = "true";
      } else {
        delete el.dataset.petalsActive;
      }
    },
    [elementRef, onProgress],
  );

  const stopRaf = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stopRaf();
    activeRef.current = false;
    completeRef.current = false;
    keyModeRef.current = false;
    pointerIdRef.current = null;
    const el = elementRef.current;
    if (el) {
      delete el.dataset.holding;
      delete el.dataset.petalsActive;
      el.dataset.resetting = "true";
      window.setTimeout(() => {
        if (elementRef.current) {
          delete elementRef.current.dataset.resetting;
        }
      }, 220);
    }
    applyProgress(0);
  }, [applyProgress, elementRef, stopRaf]);

  const finish = useCallback(() => {
    if (completeRef.current) {
      return;
    }
    completeRef.current = true;
    activeRef.current = false;
    stopRaf();
    applyProgress(1);

    const el = elementRef.current;
    if (el && pointerIdRef.current !== null && el.hasPointerCapture(pointerIdRef.current)) {
      el.releasePointerCapture(pointerIdRef.current);
    }
    pointerIdRef.current = null;
    if (el) {
      delete el.dataset.holding;
    }

    onComplete();
  }, [applyProgress, elementRef, onComplete, stopRaf]);

  const tick = useCallback(
    (ts: number) => {
      if (!activeRef.current || completeRef.current) {
        return;
      }
      const elapsed = ts - startTsRef.current;
      const progress = Math.max(0, Math.min(1, elapsed / duration));
      applyProgress(progress);
      if (progress >= 1) {
        finish();
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    },
    [applyProgress, duration, finish],
  );

  const start = useCallback(
    (pointerId?: number) => {
      if (activeRef.current || completeRef.current) {
        return;
      }
      activeRef.current = true;
      startTsRef.current = performance.now();
      if (typeof pointerId === "number") {
        pointerIdRef.current = pointerId;
      }
      if (elementRef.current) {
        delete elementRef.current.dataset.resetting;
        elementRef.current.dataset.holding = "true";
      }
      onStart?.();
      rafRef.current = requestAnimationFrame(tick);
    },
    [elementRef, onStart, tick],
  );

  const cancelBeforeComplete = useCallback(() => {
    if (!activeRef.current || completeRef.current) {
      return;
    }
    const el = elementRef.current;
    if (el && pointerIdRef.current !== null && el.hasPointerCapture(pointerIdRef.current)) {
      el.releasePointerCapture(pointerIdRef.current);
    }
    reset();
  }, [elementRef, reset]);

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>) => {
      if (event.button !== 0 && event.pointerType === "mouse") {
        return;
      }
      const el = elementRef.current;
      if (!el) {
        return;
      }
      el.setPointerCapture(event.pointerId);
      start(event.pointerId);
    },
    [elementRef, start],
  );

  const onPointerUp = useCallback(() => {
    cancelBeforeComplete();
  }, [cancelBeforeComplete]);

  const onPointerCancel = useCallback(() => {
    reset();
  }, [reset]);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if ((event.key === "Enter" || event.key === " ") && !event.repeat) {
        event.preventDefault();
        keyModeRef.current = true;
        start();
      }
    },
    [start],
  );

  const onKeyUp = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if ((event.key === "Enter" || event.key === " ") && keyModeRef.current) {
        event.preventDefault();
        cancelBeforeComplete();
      }
    },
    [cancelBeforeComplete],
  );

  useEffect(() => {
    return () => {
      stopRaf();
    };
  }, [stopRaf]);

  return {
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onKeyDown,
    onKeyUp,
    reset,
    getProgress: () => progressRef.current,
  };
}
