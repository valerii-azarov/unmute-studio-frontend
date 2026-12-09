import type Konva from 'konva';

const HIT_FILL = 'rgba(0, 0, 0, 0)';

const drawRectHit = (context: Konva.Context, shape: Konva.Shape) => {
  context.beginPath();
  context.rect(0, 0, shape.width(), shape.height());
  context.closePath();
  context.fillStrokeShape(shape);
};

const clampRadius = (radius: number, width: number, height: number) => {
  return Math.max(0, Math.min(radius, width / 2, height / 2));
};

const canvasUtils = {
  drawRectHit,
  clampRadius,
};

export { canvasUtils, HIT_FILL };
