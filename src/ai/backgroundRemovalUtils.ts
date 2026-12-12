import type { SegmentResponse, SegmentResult } from './backgroundRemovalTypes';
import { imageLoadUtils } from '../utils/imageLoadUtils';

type Pending = {
  resolve: (result: SegmentResult) => void;
  reject: (error: Error) => void;
};

type Size = {
  width: number;
  height: number;
};

const MODEL_SHORT_SIDE = 512;
const MODEL_MAX_SIDE = 640;
const MODEL_STEP = 32;
const OUTPUT_MAX_SIDE = 2560;
const PERSON_MASK_SIDE = 1024;
const CUTOUT_TYPE = 'image/webp';
const CUTOUT_QUALITY = 0.95;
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

const roundToStep = (value: number) => Math.max(MODEL_STEP, Math.round(value / MODEL_STEP) * MODEL_STEP);

const getModelSize = ({ width, height }: Size): Size => {
  const scale = Math.min(MODEL_SHORT_SIDE / Math.min(width, height), MODEL_MAX_SIDE / Math.max(width, height));
  return { width: roundToStep(width * scale), height: roundToStep(height * scale) };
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
  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, size.width, size.height);
  return context.getImageData(0, 0, size.width, size.height);
};

const segment = (input: ImageData, photo: ImageData) => {
  const id = nextId;
  nextId += 1;
  return new Promise<SegmentResult>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, input, photo }, [input.data.buffer, photo.data.buffer]);
  });
};

const encodeCutout = (canvas: HTMLCanvasElement) => {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Cutout encode failed'))),
      CUTOUT_TYPE,
      CUTOUT_QUALITY,
    );
  });
};

const drawResult = ({ pixels, width, height }: SegmentResult) => {
  const { canvas, context } = createCanvas({ width, height });
  context.putImageData(new ImageData(new Uint8ClampedArray(pixels), width, height), 0, 0);
  return canvas;
};

const removeBackground = async (src: string) => {
  const image = await imageLoadUtils.load(src);
  const naturalSize = { width: image.naturalWidth, height: image.naturalHeight };
  const input = readPixels(image, getModelSize(naturalSize));
  const photo = readPixels(image, scaleToFit(naturalSize, OUTPUT_MAX_SIDE));
  const result = await segment(input, photo);
  if (!result.hasPerson) throw new Error(NO_PERSON_MESSAGE);

  const blob = await encodeCutout(drawResult(result));
  return URL.createObjectURL(blob);
};

const segmentPerson = async (image: HTMLImageElement) => {
  const naturalSize = { width: image.naturalWidth, height: image.naturalHeight };
  const input = readPixels(image, getModelSize(naturalSize));
  const photo = readPixels(image, scaleToFit(naturalSize, PERSON_MASK_SIDE));
  const result = await segment(input, photo);
  return result.hasPerson ? drawResult(result) : null;
};

const isNoPerson = (error: unknown) => error instanceof Error && error.message === NO_PERSON_MESSAGE;

const backgroundRemovalUtils = {
  removeBackground,
  segmentPerson,
  encodeCutout,
  isNoPerson,
  hasModel: () => hasModel,
};

export { backgroundRemovalUtils };
