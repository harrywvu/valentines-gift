function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export function applyFogTexture(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  ctx.save();
  ctx.globalCompositeOperation = "source-over";
  ctx.clearRect(0, 0, width, height);

  const base = ctx.createLinearGradient(0, 0, width, height);
  base.addColorStop(0, "rgba(248, 243, 240, 0.86)");
  base.addColorStop(0.5, "rgba(234, 229, 227, 0.84)");
  base.addColorStop(1, "rgba(221, 218, 216, 0.86)");
  ctx.fillStyle = base;
  ctx.fillRect(0, 0, width, height);

  const noiseCanvas = document.createElement("canvas");
  noiseCanvas.width = 96;
  noiseCanvas.height = 96;
  const noiseCtx = noiseCanvas.getContext("2d", { willReadFrequently: true });
  if (!noiseCtx) {
    ctx.restore();
    return;
  }

  const img = noiseCtx.createImageData(noiseCanvas.width, noiseCanvas.height);
  for (let i = 0; i < img.data.length; i += 4) {
    const value = 220 + Math.floor(Math.random() * 30);
    const alpha = clamp(58 + Math.floor((Math.random() - 0.5) * 36), 24, 88);
    img.data[i] = value;
    img.data[i + 1] = value;
    img.data[i + 2] = value;
    img.data[i + 3] = alpha;
  }
  noiseCtx.putImageData(img, 0, 0);

  const pattern = ctx.createPattern(noiseCanvas, "repeat");
  if (pattern) {
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, width, height);
  }

  ctx.restore();
}
