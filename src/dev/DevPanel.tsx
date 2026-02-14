import { Act1State } from "../act1/stateMachine";
import styles from "../styles/chat.module.css";

type DevPanelProps = {
  visible: boolean;
  state: Act1State;
  holdProgress: number;
  audioUnlocked: boolean;
};

export function DevPanel({ visible, state, holdProgress, audioUnlocked }: DevPanelProps) {
  if (!visible) {
    return null;
  }

  return (
    <aside className={styles.devPanel}>
      <h3>Dev Panel</h3>
      <p>state: {state}</p>
      <p>hold: {Math.round(holdProgress * 100)}%</p>
      <p>audioUnlocked: {String(audioUnlocked)}</p>
    </aside>
  );
}
