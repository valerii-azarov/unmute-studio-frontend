import type { BackdropBlur, ImageElement, Palette, PhotoBackdrop } from '../design/types';
import { photoRefUtils } from '../designs/photoRefUtils';
import { imageLoadUtils } from '../utils/imageLoadUtils';

type Size = {
  width: number;
  height: number;
};

type BackdropInput = {
  cutoutSrc: string;
  originalSrc: string;
  backdrop: PhotoBackdrop;
  color: string | null;
};

const BLUR_SIDES: Record<BackdropBlur, number> = { soft: 96, medium: 48, strong: 24 };
const FILL_STEPS = [4, 16];
const RESAMPLE_STEP = 2;
const OUTPUT_TYPE = 'image/jpeg';
const OUTPUT_QUALITY = 0.92;
const CACHE_LIMIT = 12;

const cache = new Map<string, Promise<string>>();

const createCanvas = ({ width, height }: Size) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
};

const getContext = (canvas: HTMLCanvasElement) => {
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas 2D is not available');

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = 'high';
  return context;
};

const drawScaled = (source: HTMLCanvasElement, size: Size) => {
  const canvas = createCanvas(size);
  getContext(canvas).drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const resample = (source: HTMLCanvasElement, target: Size) => {
  let current = source;
  while (current.width > target.width * RESAMPLE_STEP || current.width * RESAMPLE_STEP < target.width) {
    const factor = current.width > target.width ? 1 / RESAMPLE_STEP : RESAMPLE_STEP;
    current = drawScaled(current, { width: current.width * factor, height: current.height * factor });
  }
  return drawScaled(current, target);
};

const blur = (source: HTMLCanvasElement, shortSide: number) => {
  const scale = Math.min(1, shortSide / Math.min(source.width, source.height));
  const small = resample(source, { width: source.width * scale, height: source.height * scale });
  return resample(small, source);
};

const getSize = (image: HTMLImageElement): Size => ({ width: image.naturalWidth, height: image.naturalHeight });

const drawBackground = (original: HTMLImageElement, cutout: HTMLImageElement) => {
  const canvas = createCanvas(getSize(cutout));
  const context = getContext(canvas);
  context.drawImage(original, 0, 0, canvas.width, canvas.height);
  context.globalCompositeOperation = 'destination-out';
  context.drawImage(cutout, 0, 0, canvas.width, canvas.height);
  return canvas;
};

const drawBlurred = (original: HTMLImageElement, cutout: HTMLImageElement, level: BackdropBlur) => {
  const background = drawBackground(original, cutout);
  const shortSide = BLUR_SIDES[level];
  const canvas = blur(background, shortSide);
  const context = getContext(canvas);
  context.globalCompositeOperation = 'destination-over';
  FILL_STEPS.forEach((step) => context.drawImage(blur(background, shortSide / step), 0, 0));
  context.drawImage(resample(background, { width: 1, height: 1 }), 0, 0, canvas.width, canvas.height);
  return canvas;
};

const drawColor = (cutout: HTMLImageElement, color: string) => {
  const canvas = createCanvas(getSize(cutout));
  const context = getContext(canvas);
  context.fillStyle = color;
  context.fillRect(0, 0, canvas.width, canvas.height);
  return canvas;
};

const toUrl = (canvas: HTMLCanvasElement) => {
  return new Promise<string>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(URL.createObjectURL(blob)) : reject(new Error('Backdrop encoding failed'))),
      OUTPUT_TYPE,
      OUTPUT_QUALITY,
    );
  });
};

const render = async ({ cutoutSrc, originalSrc, backdrop, color }: BackdropInput) => {
  const [cutout, original] = await Promise.all([imageLoadUtils.load(cutoutSrc), imageLoadUtils.load(originalSrc)]);
  const canvas =
    backdrop.kind === 'blur' ? drawBlurred(original, cutout, backdrop.blur) : drawColor(cutout, color ?? '#000');
  getContext(canvas).drawImage(cutout, 0, 0, canvas.width, canvas.height);
  return toUrl(canvas);
};

const getKey = ({ cutoutSrc, originalSrc, backdrop, color }: BackdropInput) => {
  const setting = backdrop.kind === 'blur' ? backdrop.blur : color;
  return [cutoutSrc, originalSrc, backdrop.kind, setting].join('|');
};

const evictOldest = () => {
  const [oldestKey, oldest] = cache.entries().next().value ?? [];
  if (!oldestKey || !oldest) return;

  cache.delete(oldestKey);
  void oldest.then((url) => URL.revokeObjectURL(url)).catch(() => undefined);
};

const compose = (input: BackdropInput) => {
  const key = getKey(input);
  const cached = cache.get(key);
  if (cached) return cached;

  const result = render(input);
  cache.set(key, result);
  result.catch(() => cache.delete(key));
  if (cache.size > CACHE_LIMIT) evictOldest();
  return result;
};

const getInput = (element: ImageElement, palette: Palette): BackdropInput | null => {
  const { src, originalSrc, backdrop } = element;
  if (!backdrop || !originalSrc || !src) return null;
  if (photoRefUtils.isPhotoRef(src) || photoRefUtils.isPhotoRef(originalSrc)) return null;

  const color = backdrop.kind === 'color' ? palette[backdrop.color] : null;
  return { cutoutSrc: src, originalSrc, backdrop, color };
};

const resolveSrc = async (element: ImageElement, palette: Palette) => {
  const input = getInput(element, palette);
  return input ? compose(input) : element.src;
};

const backdropUtils = {
  getInput,
  getKey,
  compose,
  resolveSrc,
};

export type { BackdropInput };
export { backdropUtils };
