const SAMPLE_W = 64;
const SAMPLE_H = 128;

export type ProgressEstimator = {
  estimate: (fogCanvas: HTMLCanvasElement) => number;
};

export function createProgressEstimator(): ProgressEstimator {
  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = SAMPLE_W;
  sampleCanvas.height = SAMPLE_H;
  const sampleCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });

  if (!sampleCtx) {
    return {
      estimate: () => 0,
    };
  }

  const totalPixels = SAMPLE_W * SAMPLE_H;

  return {
    estimate: (fogCanvas: HTMLCanvasElement) => {
      sampleCtx.clearRect(0, 0, SAMPLE_W, SAMPLE_H);
      sampleCtx.drawImage(fogCanvas, 0, 0, SAMPLE_W, SAMPLE_H);
      const data = sampleCtx.getImageData(0, 0, SAMPLE_W, SAMPLE_H).data;

      let cleared = 0;
      for (let i = 3; i < data.length; i += 4) {
        if (data[i] < 20) {
          cleared += 1;
        }
      }

      return cleared / totalPixels;
    },
  };
}
