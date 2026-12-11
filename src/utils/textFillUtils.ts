import { textLayoutUtils, type TextColors, type TextLayout } from './textLayoutUtils';

const MAX_RESOLUTION = 3;
const MAX_CANVAS_SIDE = 4096;
const RESOLUTION_STEP = 0.5;

type FilledText = {
  layout: TextLayout;
  colors: TextColors;
  photo: HTMLImageElement;
};

type FillCache = FilledText & {
  resolution: number;
  canvas: HTMLCanvasElement;
};

const getResolution = (context: CanvasRenderingContext2D, layout: TextLayout) => {
  const { a, b } = context.getTransform();
  const wanted = Math.min(Math.hypot(a, b), MAX_RESOLUTION);
  const margin = layout.fontSize * 2;
  const limit = MAX_CANVAS_SIDE / Math.max(layout.width + margin, layout.height + margin);
  return Math.max(RESOLUTION_STEP, Math.ceil(Math.min(wanted, limit) / RESOLUTION_STEP) * RESOLUTION_STEP);
};

const drawCover = (context: CanvasRenderingContext2D, photo: HTMLImageElement, width: number, height: number) => {
  const scale = Math.max(width / photo.naturalWidth, height / photo.naturalHeight);
  const drawWidth = photo.naturalWidth * scale;
  const drawHeight = photo.naturalHeight * scale;
  context.drawImage(photo, (width - drawWidth) / 2, (height - drawHeight) / 2, drawWidth, drawHeight);
};

const renderFill = ({ layout, colors, photo }: FilledText, resolution: number) => {
  const margin = layout.fontSize;
  const width = layout.width + margin * 2;
  const height = layout.height + margin * 2;
  const canvas = document.createElement('canvas');
  canvas.width = Math.ceil(width * resolution);
  canvas.height = Math.ceil(height * resolution);
  const context = canvas.getContext('2d');
  if (!context) return canvas;

  context.scale(resolution, resolution);
  context.translate(margin, margin);
  textLayoutUtils.drawLayout(context, layout, colors);
  context.globalCompositeOperation = 'source-in';
  context.translate(-margin, -margin);
  drawCover(context, photo, width, height);
  return canvas;
};

const isCacheFor = (cache: FillCache | null, filled: FilledText, resolution: number): cache is FillCache => {
  if (!cache) return false;
  const isSame = cache.layout === filled.layout && cache.colors === filled.colors && cache.photo === filled.photo;
  return isSame && cache.resolution === resolution;
};

const drawFilled = (context: CanvasRenderingContext2D, filled: FilledText, cache: FillCache | null) => {
  const resolution = getResolution(context, filled.layout);
  const ready = isCacheFor(cache, filled, resolution)
    ? cache
    : { ...filled, resolution, canvas: renderFill(filled, resolution) };
  const margin = filled.layout.fontSize;
  context.drawImage(
    ready.canvas,
    -margin,
    -margin,
    filled.layout.width + margin * 2,
    filled.layout.height + margin * 2,
  );
  return ready;
};

const textFillUtils = {
  drawFilled,
};

export { textFillUtils, type FillCache };
