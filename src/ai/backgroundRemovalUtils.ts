import type { SegmentResponse, SegmentResult } from './backgroundRemovalTypes';

type Pending = {
  resolve: (result: SegmentResult) => void;
  reject: (error: Error) => void;
};

type Size = {
  width: number;
  height: number;
};

const INPUT_MAX_SIDE = 1024;
const OUTPUT_MAX_SIDE = 2560;
const PERSON_ALPHA = 128;
const MIN_PERSON_SHARE = 0.01;
const NO_PERSON_MESSAGE = 'No person';

const pending = new Map<number, Pending>();
let worker: Worker | null = null;
let nextId = 1;
let hasModel = false;

const handleMessage = (event: MessageEvent<SegmentResponse>) => {
  const request = pending.get(event.data.id);
  if (!request) return;

  pending.delete(event.data.id);
  if (event.data.type === 'error') {
    request.reject(new Error(event.data.message));
    return;
  }
  hasModel = true;
  request.resolve(event.data);
};

const getWorker = () => {
  if (worker) return worker;

  worker = new Worker(new URL('./backgroundRemoval.worker.ts', import.meta.url), { type: 'module' });
  worker.addEventListener('message', handleMessage);
  return worker;
};

const scaleToFit = ({ width, height }: Size, maxSide: number): Size => {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
};

const loadImage = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

const createCanvas = ({ width, height }: Size) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  return { canvas, context };
};

const readPixels = (image: HTMLImageElement, size: Size) => {
  const { context } = createCanvas(size);
  context.drawImage(image, 0, 0, size.width, size.height);
  return context.getImageData(0, 0, size.width, size.height);
};

const segment = (image: ImageData) => {
  const id = nextId;
  nextId += 1;
  return new Promise<SegmentResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, image }, [image.data.buffer]);
  });
};

const hasPerson = (alpha: Uint8ClampedArray) => {
  let personPixels = 0;
  for (const value of alpha) if (value >= PERSON_ALPHA) personPixels += 1;
  return personPixels / alpha.length >= MIN_PERSON_SHARE;
};

const createMaskCanvas = ({ alpha, width, height }: SegmentResult) => {
  const values = new Uint8ClampedArray(alpha);
  if (!hasPerson(values)) throw new Error(NO_PERSON_MESSAGE);

  const { canvas, context } = createCanvas({ width, height });
  const pixels = context.createImageData(width, height);
  values.forEach((value, index) => {
    pixels.data[index * 4 + 3] = value;
  });
  context.putImageData(pixels, 0, 0);
  return canvas;
};

const encodePng = (canvas: HTMLCanvasElement) => {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Cutout encode failed'))), 'image/png');
  });
};

const cutOut = (image: HTMLImageElement, mask: HTMLCanvasElement) => {
  const size = scaleToFit({ width: image.naturalWidth, height: image.naturalHeight }, OUTPUT_MAX_SIDE);
  const { canvas, context } = createCanvas(size);
  context.drawImage(image, 0, 0, size.width, size.height);
  context.globalCompositeOperation = 'destination-in';
  context.imageSmoothingQuality = 'high';
  context.drawImage(mask, 0, 0, size.width, size.height);
  return encodePng(canvas);
};

const removeBackground = async (src: string) => {
  const image = await loadImage(src);
  const inputSize = scaleToFit({ width: image.naturalWidth, height: image.naturalHeight }, INPUT_MAX_SIDE);
  const result = await segment(readPixels(image, inputSize));
  const blob = await cutOut(image, createMaskCanvas(result));
  return URL.createObjectURL(blob);
};

const isNoPerson = (error: unknown) => error instanceof Error && error.message === NO_PERSON_MESSAGE;

const backgroundRemovalUtils = {
  removeBackground,
  isNoPerson,
  hasModel: () => hasModel,
};

export { backgroundRemovalUtils };
