import * as ort from 'onnxruntime-web/wasm';
import wasmPath from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import type { Face, FaceRequest, FaceResponse } from './faceDetectionTypes';

const MODEL_PATH = '/models/face_rfb320.onnx';
const CHANNELS = 3;
const PIXEL_MEAN = 127;
const PIXEL_SCALE = 128;
const MIN_SCORE = 0.7;
const MAX_OVERLAP = 0.3;
const BOX_SIZE = 4;
const SCORE_SIZE = 2;

ort.env.wasm.wasmPaths = { wasm: wasmPath };
ort.env.wasm.numThreads = 1;
ort.env.logLevel = 'error';

let sessionPromise: Promise<ort.InferenceSession> | null = null;

const getSession = () => {
  sessionPromise ??= ort.InferenceSession.create(MODEL_PATH, { executionProviders: ['wasm'] }).catch(
    (error: unknown) => {
      sessionPromise = null;
      throw error;
    },
  );
  return sessionPromise;
};

const toTensor = ({ data, width, height }: ImageData) => {
  const planeSize = width * height;
  const values = new Float32Array(CHANNELS * planeSize);
  for (let pixel = 0; pixel < planeSize; pixel += 1) {
    for (let channel = 0; channel < CHANNELS; channel += 1) {
      values[channel * planeSize + pixel] = (data[pixel * 4 + channel] - PIXEL_MEAN) / PIXEL_SCALE;
    }
  }
  return new ort.Tensor('float32', values, [1, CHANNELS, height, width]);
};

const getArea = (face: Face) => Math.max(0, face.right - face.left) * Math.max(0, face.bottom - face.top);

const getOverlap = (first: Face, second: Face) => {
  const width = Math.min(first.right, second.right) - Math.max(first.left, second.left);
  const height = Math.min(first.bottom, second.bottom) - Math.max(first.top, second.top);
  if (width <= 0 || height <= 0) return 0;

  const shared = width * height;
  return shared / (getArea(first) + getArea(second) - shared);
};

const readCandidates = (scores: Float32Array, boxes: Float32Array) => {
  const candidates: Face[] = [];
  for (let index = 0; index < scores.length / SCORE_SIZE; index += 1) {
    const score = scores[index * SCORE_SIZE + 1];
    if (score < MIN_SCORE) continue;

    const [left, top, right, bottom] = boxes.subarray(index * BOX_SIZE, index * BOX_SIZE + BOX_SIZE);
    candidates.push({ left, top, right, bottom, score });
  }
  return candidates.sort((first, second) => second.score - first.score);
};

const suppress = (candidates: Face[]) => {
  const faces: Face[] = [];
  for (const candidate of candidates) {
    if (faces.every((face) => getOverlap(face, candidate) < MAX_OVERLAP)) faces.push(candidate);
  }
  return faces;
};

const detect = async (input: ImageData) => {
  const session = await getSession();
  const outputs = await session.run({ [session.inputNames[0]]: toTensor(input) });
  const scores = outputs.scores?.data;
  const boxes = outputs.boxes?.data;
  if (!(scores instanceof Float32Array) || !(boxes instanceof Float32Array)) throw new Error('Unexpected face output');

  return suppress(readCandidates(scores, boxes));
};

const reply = (response: FaceResponse) => globalThis.postMessage(response);

globalThis.addEventListener('message', (event: MessageEvent<FaceRequest>) => {
  const { id, input } = event.data;
  detect(input)
    .then((faces) => reply({ type: 'done', id, faces }))
    .catch((error: unknown) => reply({ type: 'error', id, message: String(error) }));
});
