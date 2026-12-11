import * as ort from 'onnxruntime-web/wasm';
import wasmPath from 'onnxruntime-web/ort-wasm-simd-threaded.wasm?url';
import type { SegmentRequest, SegmentResponse, SegmentResult } from './backgroundRemovalTypes';
import { mattingUtils } from './mattingUtils';

const MODEL_PATH = '/models/modnet_fp16.onnx';
const CHANNELS = 3;
const CHANNEL_MAX = 255;
const NORMALIZE_SHIFT = 0.5;

ort.env.wasm.wasmPaths = { wasm: wasmPath };
ort.env.wasm.numThreads = 1;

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
      values[channel * planeSize + pixel] =
        (data[pixel * 4 + channel] / CHANNEL_MAX - NORMALIZE_SHIFT) / NORMALIZE_SHIFT;
    }
  }
  return new ort.Tensor('float32', values, [1, CHANNELS, height, width]);
};

const predictMatte = async (input: ImageData) => {
  const session = await getSession();
  const outputs = await session.run({ [session.inputNames[0]]: toTensor(input) });
  const matte = outputs[session.outputNames[0]].data;
  if (!(matte instanceof Float32Array)) throw new Error('Unexpected matte type');
  return matte;
};

const segment = async ({ id, input, photo }: SegmentRequest): Promise<SegmentResult> => {
  const alpha = mattingUtils.cleanMatte(await predictMatte(input));
  const matte = { alpha, width: input.width, height: input.height };
  const hasPerson = mattingUtils.hasPerson(alpha);
  const { width, height } = photo;

  if (!hasPerson) return { type: 'done', id, pixels: photo.data.buffer, width, height, hasPerson };

  const blurred = mattingUtils.estimateLayers(input.data, matte);
  const result = mattingUtils.cutOut(photo, matte, blurred);
  return { type: 'done', id, pixels: result.data.buffer, width, height, hasPerson };
};

const reply = (response: SegmentResponse, transfer: Transferable[] = []) => {
  globalThis.postMessage(response, { transfer });
};

globalThis.addEventListener('message', (event: MessageEvent<SegmentRequest>) => {
  segment(event.data)
    .then((response) => reply(response, [response.pixels]))
    .catch((error: unknown) => reply({ type: 'error', id: event.data.id, message: String(error) }));
});
