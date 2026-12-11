type Grid = {
  width: number;
  height: number;
};

type Matte = Grid & {
  alpha: Float32Array;
};

type Line = {
  source: Float32Array;
  target: Float32Array;
  offset: number;
  step: number;
  length: number;
  radius: number;
};

type Layers = {
  image: Float32Array;
  foreground: Float32Array;
  background: Float32Array;
  alpha: Float32Array;
};

type Blurred = {
  foreground: Float32Array;
  background: Float32Array;
};

type AxisMap = {
  low: Int32Array;
  high: Int32Array;
  weight: Float32Array;
};

type Corners = {
  width: number;
  topLeft: number;
  topRight: number;
  bottomLeft: number;
  bottomRight: number;
  topLeftWeight: number;
  topRightWeight: number;
  bottomLeftWeight: number;
  bottomRightWeight: number;
};

const CHANNELS = 3;
const MATTE_LOW = 0.03;
const MATTE_HIGH = 0.97;
const PERSON_ALPHA = 0.5;
const MIN_PERSON_SHARE = 0.01;
const WIDE_RADIUS_SHARE = 0.08;
const NARROW_RADIUS = 2;
const DIVISION_GUARD = 1e-5;
const OPAQUE_ALPHA = 0.996;
const CLEAR_ALPHA = 0.004;
const CHANNEL_MAX = 255;
const EMPTY_CORNERS: Corners = {
  width: 0,
  topLeft: 0,
  topRight: 0,
  bottomLeft: 0,
  bottomRight: 0,
  topLeftWeight: 0,
  topRightWeight: 0,
  bottomLeftWeight: 0,
  bottomRightWeight: 0,
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const cleanMatte = (raw: Float32Array) => {
  return raw.map((value) => clamp((value - MATTE_LOW) / (MATTE_HIGH - MATTE_LOW), 0, 1));
};

const hasPerson = (alpha: Float32Array) => {
  let personPixels = 0;
  for (const value of alpha) if (value >= PERSON_ALPHA) personPixels += 1;
  return personPixels / alpha.length >= MIN_PERSON_SHARE;
};

const blurLine = ({ source, target, offset, step, length, radius }: Line) => {
  let sum = 0;
  let count = 0;
  for (let index = 0; index < Math.min(radius, length); index += 1) {
    sum += source[offset + index * step];
    count += 1;
  }

  for (let index = 0; index < length; index += 1) {
    const entering = index + radius;
    const leaving = index - radius - 1;
    if (entering < length) {
      sum += source[offset + entering * step];
      count += 1;
    }
    if (leaving >= 0) {
      sum -= source[offset + leaving * step];
      count -= 1;
    }
    target[offset + index * step] = sum / count;
  }
};

const blurAxis = (source: Float32Array, grid: Grid, channels: number, radius: number, isVertical: boolean) => {
  const target = new Float32Array(source.length);
  const lineCount = isVertical ? grid.width : grid.height;
  const length = isVertical ? grid.height : grid.width;
  const step = (isVertical ? grid.width : 1) * channels;

  for (let line = 0; line < lineCount; line += 1) {
    const start = (isVertical ? line : line * grid.width) * channels;
    for (let channel = 0; channel < channels; channel += 1) {
      blurLine({ source, target, offset: start + channel, step, length, radius });
    }
  }
  return target;
};

const boxBlur = (source: Float32Array, grid: Grid, channels: number, radius: number) => {
  return blurAxis(blurAxis(source, grid, channels, radius, false), grid, channels, radius, true);
};

const weighLayers = ({ foreground, background, alpha }: Layers) => {
  const weightedForeground = new Float32Array(foreground.length);
  const weightedBackground = new Float32Array(background.length);
  for (let index = 0; index < foreground.length; index += 1) {
    const pixelAlpha = alpha[Math.floor(index / CHANNELS)];
    weightedForeground[index] = foreground[index] * pixelAlpha;
    weightedBackground[index] = background[index] * (1 - pixelAlpha);
  }
  return { weightedForeground, weightedBackground };
};

const blurLayers = (layers: Layers, grid: Grid, radius: number): Blurred => {
  const { weightedForeground, weightedBackground } = weighLayers(layers);
  const blurredAlpha = boxBlur(layers.alpha, grid, 1, radius);
  const foreground = boxBlur(weightedForeground, grid, CHANNELS, radius);
  const background = boxBlur(weightedBackground, grid, CHANNELS, radius);

  for (let index = 0; index < foreground.length; index += 1) {
    const pixelAlpha = blurredAlpha[Math.floor(index / CHANNELS)];
    foreground[index] /= pixelAlpha + DIVISION_GUARD;
    background[index] /= 1 - pixelAlpha + DIVISION_GUARD;
  }
  return { foreground, background };
};

const composeChannel = (image: number, alpha: number, foreground: number, background: number) => {
  const value = foreground + alpha * (image - alpha * foreground - (1 - alpha) * background);
  return clamp(value, 0, CHANNEL_MAX);
};

const composeForeground = (image: Float32Array, alpha: Float32Array, blurred: Blurred) => {
  return image.map((value, index) => {
    const pixelAlpha = alpha[Math.floor(index / CHANNELS)];
    return composeChannel(value, pixelAlpha, blurred.foreground[index], blurred.background[index]);
  });
};

const readColors = (pixels: Uint8ClampedArray) => {
  const colors = new Float32Array((pixels.length / 4) * CHANNELS);
  for (let pixel = 0; pixel < pixels.length / 4; pixel += 1) {
    for (let channel = 0; channel < CHANNELS; channel += 1) {
      colors[pixel * CHANNELS + channel] = pixels[pixel * 4 + channel];
    }
  }
  return colors;
};

const estimateLayers = (pixels: Uint8ClampedArray, matte: Matte): Blurred => {
  const image = readColors(pixels);
  const wideRadius = Math.max(NARROW_RADIUS, Math.round(Math.max(matte.width, matte.height) * WIDE_RADIUS_SHARE));
  const first = blurLayers({ image, foreground: image, background: image, alpha: matte.alpha }, matte, wideRadius);
  const foreground = composeForeground(image, matte.alpha, first);
  const layers = { image, foreground, background: first.background, alpha: matte.alpha };
  return blurLayers(layers, matte, NARROW_RADIUS);
};

const createAxisMap = (fullLength: number, smallLength: number): AxisMap => {
  const low = new Int32Array(fullLength);
  const high = new Int32Array(fullLength);
  const weight = new Float32Array(fullLength);
  const scale = smallLength / fullLength;

  for (let index = 0; index < fullLength; index += 1) {
    const position = clamp((index + 0.5) * scale - 0.5, 0, smallLength - 1);
    low[index] = Math.floor(position);
    high[index] = Math.min(smallLength - 1, low[index] + 1);
    weight[index] = position - low[index];
  }
  return { low, high, weight };
};

const setCorners = (corners: Corners, columns: AxisMap, rows: AxisMap, x: number, y: number) => {
  const columnWeight = columns.weight[x];
  const rowWeight = rows.weight[y];
  corners.topLeft = rows.low[y] * corners.width + columns.low[x];
  corners.topRight = rows.low[y] * corners.width + columns.high[x];
  corners.bottomLeft = rows.high[y] * corners.width + columns.low[x];
  corners.bottomRight = rows.high[y] * corners.width + columns.high[x];
  corners.topLeftWeight = (1 - columnWeight) * (1 - rowWeight);
  corners.topRightWeight = columnWeight * (1 - rowWeight);
  corners.bottomLeftWeight = (1 - columnWeight) * rowWeight;
  corners.bottomRightWeight = columnWeight * rowWeight;
};

const sample = (values: Float32Array, corners: Corners, channels: number, channel: number) => {
  return (
    values[corners.topLeft * channels + channel] * corners.topLeftWeight +
    values[corners.topRight * channels + channel] * corners.topRightWeight +
    values[corners.bottomLeft * channels + channel] * corners.bottomLeftWeight +
    values[corners.bottomRight * channels + channel] * corners.bottomRightWeight
  );
};

const cleanEdgeColors = (data: Uint8ClampedArray, offset: number, corners: Corners, blurred: Blurred) => {
  const alpha = data[offset + 3] / CHANNEL_MAX;
  for (let channel = 0; channel < CHANNELS; channel += 1) {
    const foreground = sample(blurred.foreground, corners, CHANNELS, channel);
    const background = sample(blurred.background, corners, CHANNELS, channel);
    data[offset + channel] = composeChannel(data[offset + channel], alpha, foreground, background);
  }
};

const cutOut = (photo: ImageData, matte: Matte, blurred: Blurred) => {
  const { data, width, height } = photo;
  const columns = createAxisMap(width, matte.width);
  const rows = createAxisMap(height, matte.height);
  const corners = { ...EMPTY_CORNERS, width: matte.width };

  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const offset = (y * width + x) * 4;
      setCorners(corners, columns, rows, x, y);
      const alpha = sample(matte.alpha, corners, 1, 0);
      data[offset + 3] = Math.round(alpha * CHANNEL_MAX);
      if (alpha > CLEAR_ALPHA && alpha < OPAQUE_ALPHA) cleanEdgeColors(data, offset, corners, blurred);
    }
  }
  return photo;
};

const mattingUtils = { cleanMatte, hasPerson, estimateLayers, cutOut };

export { mattingUtils };
