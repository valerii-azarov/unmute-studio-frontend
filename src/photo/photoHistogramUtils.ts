import type { CurveChannel } from './photoTypes';

type Histogram = Record<CurveChannel, number[]>;

const BIN_COUNT = 64;
const SAMPLE_SIDE = 128;
const PEAK_SHARE = 0.995;
const LUMA = [0.2126, 0.7152, 0.0722] as const;

const createBins = () => new Array<number>(BIN_COUNT).fill(0);

const toBin = (value: number) => Math.min(BIN_COUNT - 1, Math.floor((value / 256) * BIN_COUNT));

const readPixels = (canvas: HTMLCanvasElement) => {
  const factor = Math.min(1, SAMPLE_SIDE / Math.max(canvas.width, canvas.height, 1));
  const sample = document.createElement('canvas');
  sample.width = Math.max(1, Math.round(canvas.width * factor));
  sample.height = Math.max(1, Math.round(canvas.height * factor));
  const context = sample.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  context.drawImage(canvas, 0, 0, sample.width, sample.height);
  return context.getImageData(0, 0, sample.width, sample.height).data;
};

const normalizeBins = (bins: number[]) => {
  const peak = [...bins].sort((first, second) => first - second)[Math.floor(bins.length * PEAK_SHARE)] || 1;
  return bins.map((count) => Math.min(1, count / peak));
};

const measure = (canvas: HTMLCanvasElement): Histogram | null => {
  const pixels = readPixels(canvas);
  if (!pixels) return null;

  const histogram: Histogram = { rgb: createBins(), red: createBins(), green: createBins(), blue: createBins() };
  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] === 0) continue;
    const [red, green, blue] = [pixels[index], pixels[index + 1], pixels[index + 2]];
    histogram.red[toBin(red)] += 1;
    histogram.green[toBin(green)] += 1;
    histogram.blue[toBin(blue)] += 1;
    histogram.rgb[toBin(red * LUMA[0] + green * LUMA[1] + blue * LUMA[2])] += 1;
  }
  return {
    rgb: normalizeBins(histogram.rgb),
    red: normalizeBins(histogram.red),
    green: normalizeBins(histogram.green),
    blue: normalizeBins(histogram.blue),
  };
};

const toAreaPath = (bins: number[], size: number) => {
  const step = size / (bins.length - 1);
  const line = bins.map((value, index) => `L${(index * step).toFixed(1)} ${(size - value * size).toFixed(1)}`);
  return `M0 ${size} ${line.join(' ')} L${size} ${size} Z`;
};

const photoHistogramUtils = {
  measure,
  toAreaPath,
};

export { photoHistogramUtils, type Histogram };
