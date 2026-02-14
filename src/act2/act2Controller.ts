export type Act2Controller = {
  hasStarted: boolean;
  hasFirstStroke: boolean;
  clearedPercent: number;
  completed: boolean;
  start: () => void;
  setClearedPercent: (p: number) => void;
  complete: () => void;
};

export function createAct2Controller(): Act2Controller {
  return {
    hasStarted: false,
    hasFirstStroke: false,
    clearedPercent: 0,
    completed: false,
    start() {
      this.hasStarted = true;
    },
    setClearedPercent(p: number) {
      this.clearedPercent = p;
    },
    complete() {
      this.completed = true;
    },
  };
}
