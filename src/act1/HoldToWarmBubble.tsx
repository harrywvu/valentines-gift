import { useRef } from "react";
import { HOLD_DURATION } from "./stateMachine";
import { useHoldProgress } from "../hooks/useHoldProgress";
import styles from "../styles/chat.module.css";

type HoldToWarmBubbleProps = {
  onHoldStart: () => void;
  onHoldProgress: (value: number) => void;
  onHoldComplete: () => void;
};

export function HoldToWarmBubble({ onHoldStart, onHoldProgress, onHoldComplete }: HoldToWarmBubbleProps) {
  const bubbleRef = useRef<HTMLDivElement>(null);
  const hold = useHoldProgress({
    duration: HOLD_DURATION,
    elementRef: bubbleRef,
    onStart: onHoldStart,
    onProgress: onHoldProgress,
    onComplete: onHoldComplete,
  });

  return (
    <div className={styles.bubbleRow}>
      <div
        ref={bubbleRef}
        role="button"
        tabIndex={0}
        aria-label="Press and hold to warm"
        className={`${styles.bubble} ${styles.botBubble} ${styles.holdBubble}`}
        onPointerDown={hold.onPointerDown}
        onPointerUp={hold.onPointerUp}
        onPointerCancel={hold.onPointerCancel}
        onKeyDown={hold.onKeyDown}
        onKeyUp={hold.onKeyUp}
      >
        Press and hold this message until it warms up.
        <span className={styles.warmOverlay} />
        <span className={styles.petals} aria-hidden="true" />
      </div>
    </div>
  );
}
