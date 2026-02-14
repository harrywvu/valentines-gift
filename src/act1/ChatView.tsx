import { useEffect, useMemo, useRef, useState } from "react";
import { type ChatMessage } from "./useAct1Controller";
import { ChatBubble } from "./ChatBubble";
import { TypingIndicator } from "./TypingIndicator";
import { MemoryOptions } from "./MemoryOptions";
import { HoldToWarmBubble } from "./HoldToWarmBubble";
import { DevPanel } from "../dev/DevPanel";
import { type Act1State, type MemoryOption } from "./stateMachine";
import styles from "../styles/chat.module.css";
import AVATAR_URL from "../../assets/my_avatar.jpg";

type ChatViewProps = {
  messages: ChatMessage[];
  typing: boolean;
  showMemoryOptions: boolean;
  showHoldBubble: boolean;
  memoryOptions: readonly MemoryOption[];
  correctOption: MemoryOption;
  onWrongMemory: (option: MemoryOption) => void;
  onCorrectMemory: (option: MemoryOption) => void;
  onHoldStart: () => void;
  onHoldProgress: (value: number) => void;
  onHoldComplete: () => void;
  state: Act1State;
  holdProgress: number;
  audioUnlocked: boolean;
  onDevSkip?: () => void;
};

export function ChatView({
  messages,
  typing,
  showMemoryOptions,
  showHoldBubble,
  memoryOptions,
  correctOption,
  onWrongMemory,
  onCorrectMemory,
  onHoldStart,
  onHoldProgress,
  onHoldComplete,
  state,
  holdProgress,
  audioUnlocked,
  onDevSkip,
}: ChatViewProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const [showDevPanel, setShowDevPanel] = useState(false);

  useEffect(() => {
    const keyListener = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "d") {
        setShowDevPanel((prev) => !prev);
      }
    };
    window.addEventListener("keydown", keyListener);
    return () => window.removeEventListener("keydown", keyListener);
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, typing, showMemoryOptions, showHoldBubble]);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) {
      return;
    }
    if (showHoldBubble) {
      node.classList.add(styles.lockedScroll);
    } else {
      node.classList.remove(styles.lockedScroll);
    }
  }, [showHoldBubble]);

  const fadedThreshold = useMemo(() => Math.max(0, messages.length - 6), [messages.length]);
  const latestBotId = useMemo(() => {
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      if (messages[i].role === "bot") {
        return messages[i].id;
      }
    }
    return null;
  }, [messages]);

  return (
    <main className={styles.page}>
      {onDevSkip ? (
        <button className={styles.devSkipBtn} onClick={onDevSkip} aria-label="Skip to Act 3">
          go to current work stage
        </button>
      ) : null}
      <section className={styles.chatShell} ref={scrollerRef}>
        {messages.map((msg, index) => (
          <ChatBubble
            key={msg.id}
            role={msg.role}
            text={msg.text}
            faded={index < fadedThreshold}
            showAvatar={msg.role === "bot" && msg.id === latestBotId}
            avatarSrc={AVATAR_URL}
          />
        ))}

        {typing && <TypingIndicator />}

        {showMemoryOptions && (
          <MemoryOptions
            options={memoryOptions}
            correctOption={correctOption}
            onWrong={onWrongMemory}
            onCorrect={onCorrectMemory}
          />
        )}

        {showHoldBubble && (
          <HoldToWarmBubble
            onHoldStart={onHoldStart}
            onHoldProgress={onHoldProgress}
            onHoldComplete={onHoldComplete}
          />
        )}

        <div ref={endRef} />
      </section>

      <DevPanel
        visible={showDevPanel}
        state={state}
        holdProgress={holdProgress}
        audioUnlocked={audioUnlocked}
      />
    </main>
  );
}
