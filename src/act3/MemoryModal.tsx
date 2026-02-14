import { useEffect, useMemo, useRef } from "react";
import styles from "../styles/act3.module.css";
import type { MemoryId } from "./act3Controller";
import linesRaw from "../assets/flowers/lines.md?raw";

type MemoryModalProps = {
  memoryId: MemoryId;
  onClose: () => void;
};

const HOME_LETTER = `baby,

if love had a sound, it would be the quiet breathing on the other end of our calls
the kind that stays long after we run out of things to say

i used to think home was a place
but it turned out to be a voice saying my name at 2 a.m.
and refusing to hang up

you are in the small things i carry through the day
in every song i save
in every plan that somehow ends with you in it

we did not have perfect days
but we stayed
and that is the part i am proud of
the part i would choose again, every time

i made this for you because you make me want to build things
not just for the world
but for us

so tonight, when the screen goes dark
stay on call with me
and let me fall asleep knowing you are there

happy valentine's day, my love`;

function normalizeLine(value: string): string {
  return value
    .replace(/â€œ/g, "")
    .replace(/â€/g, "")
    .replace(/â€™/g, "'")
    .replace(/[“”]/g, "")
    .trim();
}

function parseMemoryLines(raw: string): { first: string[]; hard: string[] } {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => normalizeLine(line))
    .filter((line) => line.length > 0);

  const firstIndex = lines.findIndex((line) => line.toLowerCase() === "first");
  const hardIndex = lines.findIndex((line) => line.toLowerCase() === "hard days");

  if (firstIndex < 0 || hardIndex < 0 || hardIndex <= firstIndex) {
    return {
      first: ["the first night we stayed on call until sunrise.", "neither of us wanted to hang up."],
      hard: ["we didn't have easy days.", "but we stayed.", "that's my favorite part."],
    };
  }

  return {
    first: lines.slice(firstIndex + 1, hardIndex),
    hard: lines.slice(hardIndex + 1),
  };
}

export function MemoryModal({ memoryId, onClose }: MemoryModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const firstFocusRef = useRef<HTMLButtonElement>(null);
  const swipeStartYRef = useRef<number | null>(null);
  const memoryLines = useMemo(() => parseMemoryLines(linesRaw), []);

  useEffect(() => {
    firstFocusRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const root = dialogRef.current;
      if (!root) {
        return;
      }

      const focusables = Array.from(
        root.querySelectorAll<HTMLElement>(
          "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
        ),
      ).filter((el) => !el.hasAttribute("disabled"));

      if (focusables.length === 0) {
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement as HTMLElement | null;

      if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }

      if (event.shiftKey && active === first) {
        event.preventDefault();
        last.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const startSwipe = (event: React.PointerEvent<HTMLDivElement>) => {
    swipeStartYRef.current = event.clientY;
  };

  const moveSwipe = (event: React.PointerEvent<HTMLDivElement>) => {
    if (swipeStartYRef.current === null) {
      return;
    }

    const delta = event.clientY - swipeStartYRef.current;
    if (delta > 90) {
      swipeStartYRef.current = null;
      onClose();
    }
  };

  const endSwipe = () => {
    swipeStartYRef.current = null;
  };

  return (
    <div className={styles.modalBackdrop} onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Memory detail"
        className={styles.modalCard}
        ref={dialogRef}
        onMouseDown={(event) => event.stopPropagation()}
        onPointerDown={startSwipe}
        onPointerMove={moveSwipe}
        onPointerUp={endSwipe}
        onPointerCancel={endSwipe}
      >
        {memoryId === "first" ? <p className={styles.modalCopy}>{memoryLines.first.slice(0, 2).join("\n")}</p> : null}
        {memoryId === "hard" ? <p className={styles.modalCopy}>{memoryLines.hard.slice(0, 3).join("\n")}</p> : null}
        {memoryId === "home" ? <p className={styles.modalCopy}>{HOME_LETTER}</p> : null}

        <button ref={firstFocusRef} className={styles.closeModalButton} onClick={onClose} aria-label="Close modal">
          close
        </button>
      </div>
    </div>
  );
}
