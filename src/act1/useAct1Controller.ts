import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { resumeAudioContextOnGesture } from "../audio/audioUnlock";
import {
  Act1State,
  Act1StateMachine,
  CORRECT_MEMORY,
  type MemoryOption,
  type MessagePayload,
} from "./stateMachine";

export type ChatMessage = {
  id: string;
  role: "bot" | "user";
  text: string;
};

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms);
  });
}

export function useAct1Controller() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typing, setTyping] = useState(false);
  const [showMemoryOptions, setShowMemoryOptions] = useState(false);
  const [showHoldBubble, setShowHoldBubble] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [fsmState, setFsmState] = useState<Act1State>(Act1State.S0_LOAD);
  const [holdProgressTick, setHoldProgressTick] = useState(0);

  const holdProgressRef = useRef(0);
  const activeRunnerRef = useRef<Promise<void>>(Promise.resolve());
  const idCounterRef = useRef(0);
  const progressPublishTsRef = useRef(0);
  const startedRef = useRef(false);
  const proofPromptShownRef = useRef(false);
  const machineRef = useRef(
    new Act1StateMachine({
      onAct1Complete: () => {
        setIsComplete(true);
        console.log("Act 1 complete; transition to Act 2");
      },
    }),
  );

  const pushMessage = useCallback((role: ChatMessage["role"], text: string) => {
    idCounterRef.current += 1;
    setMessages((prev) => [...prev, { id: String(idCounterRef.current), role, text }]);
  }, []);

  const playPayload = useCallback(
    async (payload: MessagePayload) => {
      for (const msg of payload.messages) {
        setTyping(true);
        await wait(payload.typingDelay);
        pushMessage("bot", msg);
        setTyping(false);
        await wait(payload.postMessageDelay);
      }
    },
    [pushMessage],
  );

  const syncState = useCallback(() => {
    const state = machineRef.current.getState();
    setFsmState(state);
    setShowMemoryOptions(state === Act1State.S2_PROOF && proofPromptShownRef.current);
    setShowHoldBubble(state === Act1State.S4_HOLD);
  }, []);

  const enqueue = useCallback((task: () => Promise<void>) => {
    activeRunnerRef.current = activeRunnerRef.current.then(task);
    return activeRunnerRef.current;
  }, []);

  const playLinearFlowFromCurrent = useCallback(async () => {
    while (true) {
      const state = machineRef.current.getState();
      if (state === Act1State.COMPLETE || state === Act1State.S4_HOLD) {
        syncState();
        break;
      }

      const payload = machineRef.current.getPayloadForState(state);
      await playPayload(payload);

      if (state === Act1State.S2_PROOF) {
        proofPromptShownRef.current = true;
        syncState();
        break;
      }

      if (
        state === Act1State.S0_LOAD ||
        state === Act1State.S1_INTENT ||
        state === Act1State.S3_TEASE ||
        state === Act1State.S5_HANDOFF
      ) {
        machineRef.current.advanceLinearState();
        syncState();
        continue;
      }

      break;
    }
  }, [playPayload, syncState]);

  useEffect(() => {
    if (startedRef.current) {
      return;
    }
    startedRef.current = true;
    const rafId = window.requestAnimationFrame(() => {
      enqueue(playLinearFlowFromCurrent);
    });
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [enqueue, playLinearFlowFromCurrent]);

  const wrongMemory = useCallback(
    (selected: MemoryOption) => {
      enqueue(async () => {
        pushMessage("user", selected);
        const payload = machineRef.current.wrongMemory();
        await playPayload(payload);
        syncState();
      });
    },
    [enqueue, playPayload, pushMessage, syncState],
  );

  const correctMemory = useCallback(
    (selected: MemoryOption) => {
      enqueue(async () => {
        pushMessage("user", selected);
        proofPromptShownRef.current = false;
        machineRef.current.correctMemory();
        syncState();
        await playLinearFlowFromCurrent();
      });
    },
    [enqueue, playLinearFlowFromCurrent, pushMessage, syncState],
  );

  const onHoldStart = useCallback(() => {
    machineRef.current.holdStart();
  }, []);

  const onHoldProgress = useCallback((value: number) => {
    holdProgressRef.current = value;
    const now = performance.now();
    if (now - progressPublishTsRef.current > 120) {
      progressPublishTsRef.current = now;
      setHoldProgressTick((n) => n + 1);
    }
  }, []);

  const onHoldComplete = useCallback(() => {
    enqueue(async () => {
      const resumed = await resumeAudioContextOnGesture();
      if (resumed) {
        setAudioUnlocked(true);
      }
      machineRef.current.holdComplete();
      syncState();
      await playLinearFlowFromCurrent();
    });
  }, [enqueue, playLinearFlowFromCurrent, syncState]);

  const memoryOptions = useMemo(() => machineRef.current.getMemoryOptions(), []);

  return {
    messages,
    typing,
    showMemoryOptions,
    showHoldBubble,
    isComplete,
    audioUnlocked,
    fsmState,
    holdProgressTick,
    holdProgressRef,
    correctMemory,
    wrongMemory,
    onHoldStart,
    onHoldProgress,
    onHoldComplete,
    memoryOptions,
    correctOption: CORRECT_MEMORY,
  };
}
