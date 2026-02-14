import { useEffect, useRef, useState } from "react";
import styles from "../styles/chat.module.css";

type ChatBubbleProps = {
  text: string;
  role: "bot" | "user";
  faded?: boolean;
  showAvatar?: boolean;
  avatarSrc?: string;
};

export function ChatBubble({ text, role, faded = false, showAvatar = false, avatarSrc }: ChatBubbleProps) {
  const avatarCandidatesRef = useRef<string[]>([
    avatarSrc ?? "",
    "/my_avatar.jpg",
    "/assets/my_avatar.jpg",
  ]);
  const avatarIndexRef = useRef(0);
  const [resolvedAvatarSrc, setResolvedAvatarSrc] = useState(avatarSrc ?? "");

  useEffect(() => {
    avatarCandidatesRef.current = [avatarSrc ?? "", "/my_avatar.jpg", "/assets/my_avatar.jpg"];
    avatarIndexRef.current = 0;
    setResolvedAvatarSrc(avatarSrc ?? "");
  }, [avatarSrc]);

  const handleAvatarError = () => {
    if (avatarIndexRef.current >= avatarCandidatesRef.current.length - 1) {
      return;
    }
    avatarIndexRef.current += 1;
    const next = avatarCandidatesRef.current[avatarIndexRef.current];
    const bust = `${next}${next.includes("?") ? "&" : "?"}v=${Date.now()}`;
    setResolvedAvatarSrc(bust);
  };

  const isUser = role === "user";
  if (isUser) {
    return (
      <div className={`${styles.bubbleRow} ${styles.userRow}`}>
        <div className={`${styles.bubble} ${styles.userBubble} ${faded ? styles.fadedBubble : ""}`}>{text}</div>
      </div>
    );
  }

  return (
    <div className={`${styles.bubbleRow} ${styles.botRow}`}>
      <div className={styles.botMessageGroup}>
        <div className={`${styles.botAvatarShell} ${showAvatar && avatarSrc ? "" : styles.botAvatarPlaceholder}`}>
          {showAvatar && avatarSrc ? (
            <img
              className={styles.botAvatar}
              src={resolvedAvatarSrc}
              alt=""
              aria-hidden="true"
              decoding="async"
              onError={handleAvatarError}
            />
          ) : null}
        </div>
        <div className={`${styles.bubble} ${styles.botBubble} ${faded ? styles.fadedBubble : ""}`}>
          {text}
        </div>
      </div>
    </div>
  );
}
