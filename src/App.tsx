import { useCallback, useEffect, useState } from "react";
import { ChatView } from "./act1/ChatView";
import { useAct1Controller } from "./act1/useAct1Controller";
import { FogSwipeScene } from "./act2/FogSwipeScene";
import { Act3Scene } from "./act3/Act3Scene";
import styles from "./styles/sceneTransition.module.css";

enum Scene {
  ACT1 = "ACT1",
  ACT2 = "ACT2",
  ACT3 = "ACT3",
}

const TRANSITION_MS = 420;

export default function App() {
  const controller = useAct1Controller();
  const [scene, setScene] = useState<Scene>(Scene.ACT1);
  const [previousScene, setPreviousScene] = useState<Scene | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const transitionTo = useCallback((next: Scene) => {
    setScene((current) => {
      if (current === next) {
        return current;
      }

      setPreviousScene(current);
      setIsTransitioning(true);
      window.setTimeout(() => {
        setPreviousScene(null);
        setIsTransitioning(false);
      }, TRANSITION_MS);

      return next;
    });
  }, []);

  useEffect(() => {
    if (controller.isComplete && scene === Scene.ACT1) {
      transitionTo(Scene.ACT2);
    }
  }, [controller.isComplete, scene, transitionTo]);

  const renderScene = (target: Scene) => {
    if (target === Scene.ACT1) {
      return (
        <ChatView
          messages={controller.messages}
          typing={controller.typing}
          showMemoryOptions={controller.showMemoryOptions}
          showHoldBubble={controller.showHoldBubble}
          memoryOptions={controller.memoryOptions}
          correctOption={controller.correctOption}
          onWrongMemory={controller.wrongMemory}
          onCorrectMemory={controller.correctMemory}
          onHoldStart={controller.onHoldStart}
          onHoldProgress={controller.onHoldProgress}
          onHoldComplete={controller.onHoldComplete}
          state={controller.fsmState}
          holdProgress={controller.holdProgressRef.current}
          audioUnlocked={controller.audioUnlocked}
          onDevSkip={() => transitionTo(Scene.ACT3)}
        />
      );
    }

    if (target === Scene.ACT2) {
      return <FogSwipeScene onComplete={() => transitionTo(Scene.ACT3)} />;
    }

    return <Act3Scene onRestart={() => transitionTo(Scene.ACT1)} />;
  };

  return (
    <div className={styles.stage}>
      {previousScene ? <div className={`${styles.layer} ${styles.fadeOut}`}>{renderScene(previousScene)}</div> : null}
      <div className={`${styles.layer} ${isTransitioning ? styles.fadeIn : styles.visible}`}>{renderScene(scene)}</div>
    </div>
  );
}
