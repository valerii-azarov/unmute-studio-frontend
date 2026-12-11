import type { BackgroundGradient } from '../design/types';

const DEGREES_TO_RADIANS = Math.PI / 180;

type GradientColors = {
  from: string;
  to: string;
};

type GradientFill = GradientColors & {
  gradient: BackgroundGradient;
  width: number;
  height: number;
  pageCount: number;
};

const createLinear = (context: CanvasRenderingContext2D, left: number, { width, height, gradient }: GradientFill) => {
  const angle = gradient.angle * DEGREES_TO_RADIANS;
  const directionX = Math.sin(angle);
  const directionY = -Math.cos(angle);
  const half = (Math.abs(width * directionX) + Math.abs(height * directionY)) / 2;
  const centerX = left + width / 2;
  const centerY = height / 2;
  return context.createLinearGradient(
    centerX - directionX * half,
    centerY - directionY * half,
    centerX + directionX * half,
    centerY + directionY * half,
  );
};

const createRadial = (context: CanvasRenderingContext2D, left: number, { width, height }: GradientFill) => {
  const centerX = left + width / 2;
  return context.createRadialGradient(centerX, height / 2, 0, centerX, height / 2, Math.hypot(width, height) / 2);
};

const fillGradient = (context: CanvasRenderingContext2D, fill: GradientFill) => {
  const isRadial = fill.gradient.kind === 'radial';
  for (let page = 0; page < fill.pageCount; page += 1) {
    const left = page * fill.width;
    const gradient = isRadial ? createRadial(context, left, fill) : createLinear(context, left, fill);
    gradient.addColorStop(0, isRadial ? fill.to : fill.from);
    gradient.addColorStop(1, isRadial ? fill.from : fill.to);
    context.fillStyle = gradient;
    context.fillRect(left, 0, fill.width, fill.height);
  }
};

const toCss = (gradient: BackgroundGradient, { from, to }: GradientColors) => {
  if (gradient.kind === 'radial') return `radial-gradient(circle, ${to}, ${from})`;
  return `linear-gradient(${gradient.angle}deg, ${from}, ${to})`;
};

const gradientUtils = {
  fillGradient,
  toCss,
};

export { gradientUtils };
