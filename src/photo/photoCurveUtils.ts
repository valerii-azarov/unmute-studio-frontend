import { CURVE_CHANNELS } from './photoPresets';
import type { CurvePoint, Curves, Levels } from './photoTypes';

const LUT_SIZE = 256;
const LEVEL_RANGE = 0.5;
const MIDTONE_RANGE = 1.5;
const MONOTONE_LIMIT = 9;
const MAX_POINTS = 10;
const MIN_GAP = 0.02;
const REMOVE_DISTANCE = 0.12;
const CHANNEL_ORDER = ['red', 'green', 'blue'] as const;

const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

const getSlopes = (points: CurvePoint[]) => {
  const secants = points.slice(1).map((point, index) => {
    const previous = points[index];
    return (point.y - previous.y) / Math.max(point.x - previous.x, 1e-6);
  });
  const tangents = points.map((_, index) => {
    if (index === 0) return secants[0];
    if (index === points.length - 1) return secants[secants.length - 1];
    const before = secants[index - 1];
    const after = secants[index];
    return before * after <= 0 ? 0 : (before + after) / 2;
  });

  secants.forEach((secant, index) => {
    if (secant === 0) {
      tangents[index] = 0;
      tangents[index + 1] = 0;
      return;
    }
    const alpha = tangents[index] / secant;
    const beta = tangents[index + 1] / secant;
    const length = alpha * alpha + beta * beta;
    if (length <= MONOTONE_LIMIT) return;
    const factor = 3 / Math.sqrt(length);
    tangents[index] = factor * alpha * secant;
    tangents[index + 1] = factor * beta * secant;
  });
  return tangents;
};

const createEvaluator = (points: CurvePoint[]) => {
  const tangents = getSlopes(points);

  return (x: number) => {
    if (x <= points[0].x) return points[0].y;
    const last = points[points.length - 1];
    if (x >= last.x) return last.y;

    const index = points.findIndex((point, position) => x < points[position + 1]?.x && x >= point.x);
    const start = points[index];
    const end = points[index + 1];
    const width = end.x - start.x;
    const t = (x - start.x) / width;
    const t2 = t * t;
    const t3 = t2 * t;
    return clamp01(
      (2 * t3 - 3 * t2 + 1) * start.y +
        (t3 - 2 * t2 + t) * width * tangents[index] +
        (-2 * t3 + 3 * t2) * end.y +
        (t3 - t2) * width * tangents[index + 1],
    );
  };
};

const createLevelsMapper = (levels: Levels) => {
  const inputBlack = (levels.inputBlack / 100) * LEVEL_RANGE;
  const inputWhite = 1 - (levels.inputWhite / 100) * LEVEL_RANGE;
  const gamma = 2 ** ((-levels.midtones / 100) * MIDTONE_RANGE);
  const outputBlack = (levels.outputBlack / 100) * LEVEL_RANGE;
  const outputWhite = 1 - (levels.outputWhite / 100) * LEVEL_RANGE;

  return (x: number) => {
    const normalized = clamp01((x - inputBlack) / Math.max(inputWhite - inputBlack, 1e-3));
    return outputBlack + normalized ** gamma * (outputWhite - outputBlack);
  };
};

const buildLut = (curves: Curves, levels: Levels, filterCurve: CurvePoint[] | null) => {
  const mapLevels = createLevelsMapper(levels);
  const master = createEvaluator(curves.rgb);
  const filter = filterCurve ? createEvaluator(filterCurve) : (x: number) => x;
  const channels = CHANNEL_ORDER.map((channel) => createEvaluator(curves[channel]));
  const lut = new Uint8Array(LUT_SIZE * 4);

  for (let index = 0; index < LUT_SIZE; index += 1) {
    const base = master(filter(mapLevels(index / (LUT_SIZE - 1))));
    channels.forEach((evaluate, channel) => {
      lut[index * 4 + channel] = Math.round(evaluate(base) * 255);
    });
    lut[index * 4 + 3] = 255;
  }
  return lut;
};

const isIdentity = (points: CurvePoint[]) => points.every((point) => Math.abs(point.x - point.y) < 1e-4);

const hasCurves = (curves: Curves) => CURVE_CHANNELS.some((channel) => !isIdentity(curves[channel]));

const samplePath = (points: CurvePoint[], size: number, steps = 64) => {
  const evaluate = createEvaluator(points);
  return Array.from({ length: steps + 1 }, (_, step) => {
    const x = step / steps;
    return `${step === 0 ? 'M' : 'L'}${(x * size).toFixed(1)} ${((1 - evaluate(x)) * size).toFixed(1)}`;
  }).join(' ');
};

const isEndpoint = (points: CurvePoint[], index: number) => index === 0 || index === points.length - 1;

const insertPoint = (points: CurvePoint[], point: CurvePoint) => {
  const index = points.findIndex((current) => current.x > point.x);
  const previous = points[index - 1];
  const next = points[index];
  const canInsert =
    points.length < MAX_POINTS && index > 0 && point.x - previous.x >= MIN_GAP && next.x - point.x >= MIN_GAP;
  if (!canInsert) return null;

  return { points: [...points.slice(0, index), { x: point.x, y: clamp01(point.y) }, ...points.slice(index)], index };
};

const movePoint = (points: CurvePoint[], index: number, point: CurvePoint) => {
  const isEdge = isEndpoint(points, index);
  const x = isEdge
    ? points[index].x
    : Math.min(points[index + 1].x - MIN_GAP, Math.max(points[index - 1].x + MIN_GAP, point.x));
  return points.map((current, position) => (position === index ? { x, y: clamp01(point.y) } : current));
};

const isOutside = (point: CurvePoint) => point.y < -REMOVE_DISTANCE || point.y > 1 + REMOVE_DISTANCE;

const removePoint = (points: CurvePoint[], index: number) => {
  if (isEndpoint(points, index)) return points;
  return points.filter((_, position) => position !== index);
};

const findNearest = (points: CurvePoint[], point: CurvePoint, radius: number) => {
  const distances = points.map((current) => Math.hypot(current.x - point.x, current.y - point.y));
  const nearest = distances.indexOf(Math.min(...distances));
  return distances[nearest] <= radius ? nearest : -1;
};

const photoCurveUtils = {
  LUT_SIZE,
  isEndpoint,
  insertPoint,
  movePoint,
  isOutside,
  removePoint,
  findNearest,
  buildLut,
  isIdentity,
  hasCurves,
  samplePath,
};

export { photoCurveUtils };
