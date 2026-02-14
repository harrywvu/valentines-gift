import styles from "../styles/chat.module.css";

export function TypingIndicator() {
  return (
    <div className={`${styles.bubbleRow} ${styles.botRow}`}>
      <div className={`${styles.bubble} ${styles.botBubble} ${styles.typingBubble}`}>
        <span className={styles.dot} />
        <span className={styles.dot} />
        <span className={styles.dot} />
      </div>
    </div>
  );
}
