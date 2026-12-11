import type { Face, FaceResponse } from './faceDetectionTypes';
import { imageLoadUtils } from '../utils/imageLoadUtils';

type Pending = {
  resolve: (faces: Face[]) => void;
  reject: (error: Error) => void;
};

const INPUT_WIDTH = 320;
const INPUT_HEIGHT = 240;

const pending = new Map<number, Pending>();
let worker: Worker | null = null;
let nextId = 1;

const handleMessage = (event: MessageEvent<FaceResponse>) => {
  const request = pending.get(event.data.id);
  if (!request) return;

  pending.delete(event.data.id);
  if (event.data.type === 'error') request.reject(new Error(event.data.message));
  else request.resolve(event.data.faces);
};

const getWorker = () => {
  if (worker) return worker;

  worker = new Worker(new URL('./faceDetection.worker.ts', import.meta.url), { type: 'module' });
  worker.addEventListener('message', handleMessage);
  return worker;
};

const readInput = (image: HTMLImageElement) => {
  const canvas = document.createElement('canvas');
  canvas.width = INPUT_WIDTH;
  canvas.height = INPUT_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');

  context.imageSmoothingQuality = 'high';
  context.drawImage(image, 0, 0, INPUT_WIDTH, INPUT_HEIGHT);
  return context.getImageData(0, 0, INPUT_WIDTH, INPUT_HEIGHT);
};

const detectFaces = async (image: HTMLImageElement) => {
  const input = readInput(image);
  const id = nextId;
  nextId += 1;
  return new Promise<Face[]>((resolve, reject) => {
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, input }, [input.data.buffer]);
  });
};

const detect = async (src: string) => {
  const image = await imageLoadUtils.load(src);
  const faces = await detectFaces(image);
  return { faces, size: { width: image.naturalWidth, height: image.naturalHeight } };
};

const faceDetectionUtils = {
  detect,
};

export { faceDetectionUtils };
