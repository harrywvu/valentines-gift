export enum Act1State {
  S0_LOAD = "S0_LOAD",
  S1_INTENT = "S1_INTENT",
  S2_PROOF = "S2_PROOF",
  S3_TEASE = "S3_TEASE",
  S4_HOLD = "S4_HOLD",
  S5_HANDOFF = "S5_HANDOFF",
  COMPLETE = "COMPLETE",
}

export const TYPING_DELAY = 1100;
export const SHORT_DELAY = 800;
export const HOLD_DURATION = 1300;
export const WRONG_SHAKE_DURATION = 180;
export const POST_HOLD_MESSAGE_DELAY = 700;

export type FsmEventHandlers = {
  onCorrectMemory?: () => void;
  onWrongMemory?: () => void;
  onHoldStart?: () => void;
  onHoldComplete?: () => void;
  onAct1Complete?: () => void;
};

export type MessagePayload = {
  messages: string[];
  typingDelay: number;
  postMessageDelay: number;
};

const MEMORY_OPTIONS = [
  "falling asleep on call",
  "mutual gift giving",
  "cooking meals together",
] as const;

export type MemoryOption = (typeof MEMORY_OPTIONS)[number];
export const CORRECT_MEMORY: MemoryOption = "falling asleep on call";

function getGreetingByTime(date: Date): string {
  const hour = date.getHours();
  if (hour >= 5 && hour <= 11) {
    return "Good morning, baby.";
  }
  if (hour >= 12 && hour <= 17) {
    return "Hi, my love.";
  }
  return "Good evening, wifeyyy.";
}

export class Act1StateMachine {
  private state: Act1State = Act1State.S0_LOAD;
  private handlers: FsmEventHandlers;

  constructor(handlers: FsmEventHandlers = {}) {
    this.handlers = handlers;
  }

  getState(): Act1State {
    return this.state;
  }

  getMemoryOptions(): readonly MemoryOption[] {
    return MEMORY_OPTIONS;
  }

  getPayloadForState(state = this.state): MessagePayload {
    switch (state) {
      case Act1State.S0_LOAD:
        return {
          messages: [getGreetingByTime(new Date())],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
      case Act1State.S1_INTENT:
        return {
          messages: [
            "I made you something.",
            "But I need to make sure it’s really you.",
          ],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
      case Act1State.S2_PROOF:
        return {
          messages: ["Tap the one that feels like us."],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
      case Act1State.S3_TEASE:
        return {
          messages: ["there you are.", "i knew it.", "One more thing."],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
      case Act1State.S4_HOLD:
        return {
          messages: ["Press and hold this message until it warms up."],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
      case Act1State.S5_HANDOFF:
        return {
          messages: ["There you are.", "Now unlock it the way you always do."],
          typingDelay: TYPING_DELAY,
          postMessageDelay: POST_HOLD_MESSAGE_DELAY,
        };
      case Act1State.COMPLETE:
        return {
          messages: [],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
      default:
        return {
          messages: [],
          typingDelay: TYPING_DELAY,
          postMessageDelay: SHORT_DELAY,
        };
    }
  }

  advanceLinearState(): Act1State {
    switch (this.state) {
      case Act1State.S0_LOAD:
        this.state = Act1State.S1_INTENT;
        break;
      case Act1State.S1_INTENT:
        this.state = Act1State.S2_PROOF;
        break;
      case Act1State.S3_TEASE:
        this.state = Act1State.S4_HOLD;
        break;
      case Act1State.S5_HANDOFF:
        this.state = Act1State.COMPLETE;
        this.handlers.onAct1Complete?.();
        break;
      default:
        break;
    }
    return this.state;
  }

  wrongMemory(): MessagePayload {
    if (this.state !== Act1State.S2_PROOF) {
      return { messages: [], typingDelay: TYPING_DELAY, postMessageDelay: SHORT_DELAY };
    }
    this.handlers.onWrongMemory?.();
    return {
      messages: ["hmm… not quite.", "try again, baby."],
      typingDelay: TYPING_DELAY,
      postMessageDelay: SHORT_DELAY,
    };
  }

  correctMemory(): Act1State {
    if (this.state === Act1State.S2_PROOF) {
      this.state = Act1State.S3_TEASE;
      this.handlers.onCorrectMemory?.();
    }
    return this.state;
  }

  holdStart(): void {
    if (this.state === Act1State.S4_HOLD) {
      this.handlers.onHoldStart?.();
    }
  }

  holdComplete(): Act1State {
    if (this.state === Act1State.S4_HOLD) {
      this.state = Act1State.S5_HANDOFF;
      this.handlers.onHoldComplete?.();
    }
    return this.state;
  }
}
