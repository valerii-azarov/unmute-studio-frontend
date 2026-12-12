import { MAX_MASKS } from './photoPresets';
import type { BrushStroke, PhotoMask, PhotoSize } from './photoTypes';

type BrushTexture = {
  pixels: Uint8Array;
  width: number;
  height: number;
};

type CachedAlpha = {
  strokes: BrushStroke[];
  feather: number;
  width: number;
  height: number;
  alpha: Uint8Array;
};

const TEXTURE_LONG_SIDE = 768;
const DAB_SPACING = 0.25;
const MAX_HARDNESS = 0.95;
const PERCENT = 100;
const CHANNELS = 4;
const EMPTY: BrushTexture = { pixels: new Uint8Array(CHANNELS), width: 1, height: 1 };

const cache = new Map<string, CachedAlpha>();
let lastBuild: { layers: Uint8Array[]; result: BrushTexture } | null = null;

const getTextureSize = (view: PhotoSize): PhotoSize => {
  const factor = TEXTURE_LONG_SIDE / Math.max(view.width, view.height, 1);
  return {
    width: Math.max(1, Math.round(view.width * factor)),
    height: Math.max(1, Math.round(view.height * factor)),
  };
};

const drawDab = (context: CanvasRenderingContext2D, x: number, y: number, radius: number, hardness: number) => {
  const gradient = context.createRadialGradient(x, y, 0, x, y, radius);
  gradient.addColorStop(0, 'rgba(255,255,255,1)');
  gradient.addColorStop(hardness, 'rgba(255,255,255,1)');
  gradient.addColorStop(1, 'rgba(255,255,255,0)');
  context.fillStyle = gradient;
  context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
};

const drawStroke = (context: CanvasRenderingContext2D, stroke: BrushStroke, size: PhotoSize, hardness: number) => {
  const longSide = Math.max(size.width, size.height);
  const radius = Math.max(1, (stroke.size * longSide) / 2);
  const step = Math.max(1, radius * DAB_SPACING);
  const { points } = stroke;
  context.globalCompositeOperation = stroke.isErasing ? 'destination-out' : 'source-over';

  let previousX = points[0] * size.width;
  let previousY = points[1] * size.height;
  drawDab(context, previousX, previousY, radius, hardness);
  for (let index = 2; index < points.length; index += 2) {
    const x = points[index] * size.width;
    const y = points[index + 1] * size.height;
    const distance = Math.hypot(x - previousX, y - previousY);
    const count = Math.ceil(distance / step);
    for (let dab = 1; dab <= count; dab++) {
      const share = dab / count;
      drawDab(context, previousX + (x - previousX) * share, previousY + (y - previousY) * share, radius, hardness);
    }
    previousX = x;
    previousY = y;
  }
};

const rasterize = (mask: PhotoMask, size: PhotoSize) => {
  const canvas = document.createElement('canvas');
  canvas.width = size.width;
  canvas.height = size.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  const alpha = new Uint8Array(size.width * size.height);
  if (!context) return alpha;

  const hardness = Math.min(MAX_HARDNESS, 1 - mask.feather / PERCENT);
  mask.strokes.forEach((stroke) => drawStroke(context, stroke, size, hardness));
  const { data } = context.getImageData(0, 0, size.width, size.height);
  for (let index = 0; index < alpha.length; index++) alpha[index] = data[index * CHANNELS + 3];
  return alpha;
};

const getAlpha = (mask: PhotoMask, size: PhotoSize) => {
  const cached = cache.get(mask.id);
  const isFresh =
    cached?.strokes === mask.strokes &&
    cached.feather === mask.feather &&
    cached.width === size.width &&
    cached.height === size.height;
  if (cached && isFresh) return cached.alpha;

  const alpha = rasterize(mask, size);
  cache.set(mask.id, { strokes: mask.strokes, feather: mask.feather, ...size, alpha });
  return alpha;
};

const build = (masks: PhotoMask[], view: PhotoSize): BrushTexture => {
  const brushes = masks.slice(0, MAX_MASKS).map((mask, index) => ({ mask, index }));
  const painted = brushes.filter(({ mask }) => mask.kind === 'brush' && mask.strokes.length > 0);
  if (painted.length === 0) return EMPTY;

  const size = getTextureSize(view);
  const layers = brushes.map(({ mask }) =>
    painted.some((item) => item.mask === mask) ? getAlpha(mask, size) : EMPTY.pixels,
  );
  const isSame =
    lastBuild?.layers.length === layers.length && layers.every((layer, index) => lastBuild?.layers[index] === layer);
  if (lastBuild && isSame) return lastBuild.result;

  const pixels = new Uint8Array(size.width * size.height * CHANNELS);
  layers.forEach((alpha, channel) => {
    if (alpha === EMPTY.pixels) return;

    for (let pixel = 0; pixel < alpha.length; pixel++) pixels[pixel * CHANNELS + channel] = alpha[pixel];
  });
  const result = { pixels, ...size };
  lastBuild = { layers, result };
  return result;
};

const photoBrushMaskUtils = {
  build,
};

export type { BrushTexture };
export { photoBrushMaskUtils };
