import { ImageSegmenter } from '@mediapipe/tasks-vision';
import wasmLoaderPath from '@mediapipe/tasks-vision/vision_wasm_module_internal.js?url';
import wasmBinaryPath from '@mediapipe/tasks-vision/vision_wasm_module_internal.wasm?url';
import type { SegmentRequest, SegmentResponse, SegmentResult } from './backgroundRemovalTypes';

const MODEL_PATH = '/models/selfie_multiclass_256x256.tflite';
const BACKGROUND_CATEGORY = 0;
const EDGE_LOW = 0.4;
const EDGE_HIGH = 0.8;
const BLOCKED_HOSTS = ['googleapis.com'];

const nativeFetch = globalThis.fetch.bind(globalThis);

const getRequestUrl = (input: RequestInfo | URL) => (input instanceof Request ? input.url : String(input));

const isBlocked = (input: RequestInfo | URL) => {
  const { hostname } = new URL(getRequestUrl(input), globalThis.location.href);
  return BLOCKED_HOSTS.some((host) => hostname === host || hostname.endsWith(`.${host}`));
};

globalThis.fetch = (input, init) => {
  if (isBlocked(input)) return Promise.reject(new TypeError('Blocked'));
  return nativeFetch(input, init);
};

let segmenterPromise: Promise<ImageSegmenter> | null = null;

const getSegmenter = () => {
  segmenterPromise ??= ImageSegmenter.createFromOptions(
    { wasmLoaderPath, wasmBinaryPath },
    {
      baseOptions: { modelAssetPath: MODEL_PATH, delegate: 'CPU' },
      runningMode: 'IMAGE',
      outputConfidenceMasks: true,
      outputCategoryMask: false,
    },
  );
  return segmenterPromise;
};

const smoothStep = (value: number) => {
  const amount = Math.min(1, Math.max(0, (value - EDGE_LOW) / (EDGE_HIGH - EDGE_LOW)));
  return amount * amount * (3 - 2 * amount);
};

const toAlpha = (background: Float32Array) => {
  const alpha = new Uint8ClampedArray(background.length);
  for (let index = 0; index < background.length; index += 1) {
    alpha[index] = Math.round(smoothStep(1 - background[index]) * 255);
  }
  return alpha;
};

const segment = async ({ id, image }: SegmentRequest): Promise<SegmentResult> => {
  const segmenter = await getSegmenter();
  const result = segmenter.segment(image);
  const mask = result.confidenceMasks?.[BACKGROUND_CATEGORY];
  if (!mask) throw new Error('No mask');

  const alpha = toAlpha(mask.getAsFloat32Array());
  const response: SegmentResult = { type: 'done', id, alpha: alpha.buffer, width: mask.width, height: mask.height };
  result.close();
  return response;
};

const reply = (response: SegmentResponse, transfer: Transferable[] = []) => {
  globalThis.postMessage(response, { transfer });
};

globalThis.addEventListener('message', (event: MessageEvent<SegmentRequest>) => {
  segment(event.data)
    .then((response) => reply(response, [response.alpha]))
    .catch((error: unknown) => reply({ type: 'error', id: event.data.id, message: String(error) }));
});
