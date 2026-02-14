let context: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") {
    return null;
  }
  if (!context) {
    const Ctor = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) {
      return null;
    }
    context = new Ctor();
  }
  return context;
}

export async function resumeAudioContextOnGesture(): Promise<boolean> {
  const ctx = getContext();
  if (!ctx) {
    return false;
  }
  if (ctx.state === "running") {
    return true;
  }
  await ctx.resume();
  return String(ctx.state) === "running";
}
