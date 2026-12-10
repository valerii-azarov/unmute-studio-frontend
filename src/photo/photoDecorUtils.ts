import { EFFECT_COLORS } from './photoPresets';
import type { PhotoDecor, PhotoSize } from './photoTypes';

type DecorOptions = {
  shape: CanvasImageSource;
  size: PhotoSize;
  decor: PhotoDecor;
  unit: number;
  pixelRatio: number;
};

type DecorResult = {
  canvas: HTMLCanvasElement;
  padding: number;
};

type SilhouetteOptions = {
  source: CanvasImageSource;
  sourceRect: { x: number; y: number; width: number; height: number };
  drawRect: { x: number; y: number; width: number; height: number };
  size: PhotoSize;
  cornerRadius: number;
  pixelRatio: number;
};

type ShadowCast = {
  color: string;
  blur: number;
  offsetX: number;
  offsetY: number;
  x: number;
  y: number;
};

const PERCENT = 100;
const FAR_AWAY = 20000;
const BLUR_REACH = 1.5;
const EDGE_GAP = 2;
const RING_SPACING = 1.5;
const MIN_RING_TAPS = 12;
const MAX_RING_TAPS = 72;
const MAX_SHADOW_BLUR = 60;
const MAX_SHADOW_DISTANCE = 60;
const DEGREES_TO_RADIANS = Math.PI / 180;

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
};

const getShadowGeometry = (decor: PhotoDecor) => {
  const angle = decor.shadowAngle * DEGREES_TO_RADIANS;
  const distance = (decor.shadowDistance / PERCENT) * MAX_SHADOW_DISTANCE;
  return {
    blur: (decor.shadowBlur / PERCENT) * MAX_SHADOW_BLUR,
    offsetX: Math.cos(angle) * distance,
    offsetY: Math.sin(angle) * distance,
    distance,
  };
};

const getPadding = (decor: PhotoDecor) => {
  const shadow = getShadowGeometry(decor);
  const shadowReach = decor.shadowOpacity > 0 ? shadow.distance + shadow.blur * BLUR_REACH : 0;
  const glowReach = decor.glowSize > 0 ? decor.glowSize * BLUR_REACH : 0;
  return decor.outlineWidth + Math.max(shadowReach, glowReach) + EDGE_GAP;
};

const toRgba = (hex: string, alpha: number) => {
  const value = Number.parseInt(hex.slice(1), 16);
  return `rgba(${(value >> 16) & 255}, ${(value >> 8) & 255}, ${value & 255}, ${alpha})`;
};

const drawOutline = (shape: HTMLCanvasElement, width: number, color: string) => {
  const outline = createCanvas(shape.width + width * 2, shape.height + width * 2);
  const context = outline.getContext('2d');
  if (!context) return outline;

  const taps = Math.min(MAX_RING_TAPS, Math.max(MIN_RING_TAPS, Math.ceil((2 * Math.PI * width) / RING_SPACING)));
  [width, width / 2].forEach((radius) => {
    for (let tap = 0; tap < taps; tap += 1) {
      const angle = (tap / taps) * Math.PI * 2;
      context.drawImage(shape, width + Math.cos(angle) * radius, width + Math.sin(angle) * radius);
    }
  });
  context.globalCompositeOperation = 'source-in';
  context.fillStyle = color;
  context.fillRect(0, 0, outline.width, outline.height);
  return outline;
};

const castShadow = (context: CanvasRenderingContext2D, source: HTMLCanvasElement, shadow: ShadowCast) => {
  context.save();
  context.shadowColor = shadow.color;
  context.shadowBlur = shadow.blur;
  context.shadowOffsetX = FAR_AWAY + shadow.offsetX;
  context.shadowOffsetY = shadow.offsetY;
  context.drawImage(source, shadow.x - FAR_AWAY, shadow.y);
  context.restore();
};

const drawShape = (shape: CanvasImageSource, size: PhotoSize, pixelRatio: number) => {
  const canvas = createCanvas(size.width * pixelRatio, size.height * pixelRatio);
  canvas.getContext('2d')?.drawImage(shape, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const draw = ({ shape, size, decor, unit, pixelRatio }: DecorOptions): DecorResult | null => {
  const scaled = {
    ...decor,
    outlineWidth: decor.outlineWidth * unit,
    glowSize: decor.glowSize * unit,
    shadowDistance: decor.shadowDistance * unit,
    shadowBlur: decor.shadowBlur * unit,
  };
  const padding = getPadding(scaled);
  const scale = pixelRatio;
  const canvas = createCanvas((size.width + padding * 2) * scale, (size.height + padding * 2) * scale);
  const context = canvas.getContext('2d');
  if (!context) return null;

  const silhouette = drawShape(shape, size, scale);
  const outlineWidth = Math.round(scaled.outlineWidth * scale);
  const outline = outlineWidth > 0 ? drawOutline(silhouette, outlineWidth, EFFECT_COLORS[decor.outlineColor]) : null;
  const caster = outline ?? silhouette;
  const casterOrigin = padding * scale - (outline ? outlineWidth : 0);

  if (decor.glowSize > 0) {
    const glow = { blur: scaled.glowSize * scale, offsetX: 0, offsetY: 0, x: casterOrigin, y: casterOrigin };
    const color = toRgba(EFFECT_COLORS[decor.glowColor], decor.glowOpacity / PERCENT);
    castShadow(context, caster, { ...glow, color });
    castShadow(context, caster, { ...glow, color });
  }
  if (decor.shadowOpacity > 0) {
    const shadow = getShadowGeometry(scaled);
    castShadow(context, caster, {
      color: `rgba(0, 0, 0, ${decor.shadowOpacity / PERCENT})`,
      blur: shadow.blur * scale,
      offsetX: shadow.offsetX * scale,
      offsetY: shadow.offsetY * scale,
      x: casterOrigin,
      y: casterOrigin,
    });
  }
  if (outline) context.drawImage(outline, casterOrigin, casterOrigin);

  return { canvas, padding };
};

const createSilhouette = ({ source, sourceRect, drawRect, size, cornerRadius, pixelRatio }: SilhouetteOptions) => {
  const canvas = createCanvas(size.width * pixelRatio, size.height * pixelRatio);
  const context = canvas.getContext('2d');
  if (!context) return canvas;

  context.scale(pixelRatio, pixelRatio);
  if (cornerRadius > 0) {
    context.beginPath();
    context.roundRect(drawRect.x, drawRect.y, drawRect.width, drawRect.height, cornerRadius);
    context.clip();
  }
  context.drawImage(
    source,
    sourceRect.x,
    sourceRect.y,
    sourceRect.width,
    sourceRect.height,
    drawRect.x,
    drawRect.y,
    drawRect.width,
    drawRect.height,
  );
  return canvas;
};

const photoDecorUtils = {
  draw,
  createSilhouette,
};

export { photoDecorUtils, type DecorResult };
