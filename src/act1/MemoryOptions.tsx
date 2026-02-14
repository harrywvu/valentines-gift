import { useRef, useState } from "react";
import { WRONG_SHAKE_DURATION, type MemoryOption } from "./stateMachine";
import styles from "../styles/chat.module.css";

type MemoryOptionsProps = {
  options: readonly MemoryOption[];
  correctOption: MemoryOption;
  onWrong: (option: MemoryOption) => void;
  onCorrect: (option: MemoryOption) => void;
};

export function MemoryOptions({ options, correctOption, onWrong, onCorrect }: MemoryOptionsProps) {
  const [selectedCorrect, setSelectedCorrect] = useState<MemoryOption | null>(null);
  const [shaking, setShaking] = useState<MemoryOption | null>(null);
  const lockRef = useRef(false);

  const triggerSelection = (option: MemoryOption) => {
    if (lockRef.current) {
      return;
    }

    if (option === correctOption) {
      lockRef.current = true;
      setSelectedCorrect(option);
      onCorrect(option);
      return;
    }

    setShaking(option);
    window.setTimeout(() => setShaking(null), WRONG_SHAKE_DURATION);
    onWrong(option);
  };

  return (
    <div className={styles.optionsWrap}>
      {options.map((option) => {
        const isCorrectChoice = selectedCorrect === option;
        const disabled = lockRef.current && !isCorrectChoice;
        return (
          <div
            key={option}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled}
            className={`${styles.optionBubble} ${shaking === option ? styles.shake : ""} ${isCorrectChoice ? styles.optionGlow : ""} ${disabled ? styles.optionDisabled : ""}`}
            onClick={() => !disabled && triggerSelection(option)}
            onKeyDown={(event) => {
              if ((event.key === "Enter" || event.key === " ") && !disabled) {
                event.preventDefault();
                triggerSelection(option);
              }
            }}
          >
            {option}
          </div>
        );
      })}
    </div>
  );
}
