import type Konva from 'konva';
import { FORMATS } from '../content/formats';
import type { Format } from '../content/types';
import { FRAMES } from '../design/frameConstants';

const SNAP_SCREEN_PX = 6;
const ROTATION_TOLERANCE = 0.5;
const FULL_TURN_DEGREES = 360;
const MIN_SCALE = 0.01;

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type GuideTargets = {
  vertical: number[];
  horizontal: number[];
  boxes: Box[];
};

type GapMark = {
  axis: 'x' | 'y';
  from: number;
  to: number;
  at: number;
};

type GapSnap = {
  delta: number;
  marks: GapMark[];
};

type Snap = {
  delta: number;
  line: number;
};

type AxisSnap = {
  delta: number;
  lines: number[];
  gaps: GapMark[];
};

type ActiveGuides = {
  vertical: number[];
  horizontal: number[];
  gaps: GapMark[];
};

const getCanvasTargets = (format: Format): GuideTargets => {
  const { width, height } = FORMATS[format];
  const { top, bottom, side } = FRAMES[format];
  return {
    vertical: [0, side, width / 2, width - side, width],
    horizontal: [0, top, height / 2, height - bottom, height],
    boxes: [],
  };
};

const getEdgesX = (box: Box) => [box.x, box.x + box.width / 2, box.x + box.width];

const getEdgesY = (box: Box) => [box.y, box.y + box.height / 2, box.y + box.height];

const collectTargets = (stage: Konva.Stage, format: Format, excludeIds: string[]): GuideTargets => {
  const targets = getCanvasTargets(format);
  const { width } = FORMATS[format];
  stage.find('.element').forEach((node) => {
    if (excludeIds.includes(node.id()) || !node.isVisible()) return;
    const box = node.getClientRect({ relativeTo: stage });
    if (box.x > width || box.x + box.width < 0) return;
    targets.vertical.push(...getEdgesX(box));
    targets.horizontal.push(...getEdgesY(box));
    targets.boxes.push(box);
  });
  return targets;
};

const getUnion = (boxes: Box[]): Box => {
  const left = Math.min(...boxes.map((box) => box.x));
  const top = Math.min(...boxes.map((box) => box.y));
  const right = Math.max(...boxes.map((box) => box.x + box.width));
  const bottom = Math.max(...boxes.map((box) => box.y + box.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
};

const getAxisKeys = (axis: 'x' | 'y') => {
  return axis === 'x'
    ? ({ start: 'x', size: 'width', crossStart: 'y', crossSize: 'height' } as const)
    : ({ start: 'y', size: 'height', crossStart: 'x', crossSize: 'width' } as const);
};

const findEqualGap = (box: Box, others: Box[], axis: 'x' | 'y', threshold: number): GapSnap | null => {
  const { start, size, crossStart, crossSize } = getAxisKeys(axis);
  const crossEnd = box[crossStart] + box[crossSize];
  const inLine = others.filter(
    (other) => other[crossStart] < crossEnd && box[crossStart] < other[crossStart] + other[crossSize],
  );
  const before = inLine.filter((other) => other[start] + other[size] <= box[start] + threshold);
  const after = inLine.filter((other) => other[start] >= box[start] + box[size] - threshold);
  if (!before.length || !after.length) return null;

  const left = before.reduce((best, other) => (other[start] + other[size] > best[start] + best[size] ? other : best));
  const right = after.reduce((best, other) => (other[start] < best[start] ? other : best));
  const leftEnd = left[start] + left[size];
  const target = (leftEnd + right[start] - box[size]) / 2;
  const delta = target - box[start];
  if (Math.abs(delta) > threshold || target <= leftEnd) return null;

  const crossFrom = Math.max(box[crossStart], left[crossStart], right[crossStart]);
  const crossTo = Math.min(crossEnd, left[crossStart] + left[crossSize], right[crossStart] + right[crossSize]);
  const at = crossTo > crossFrom ? (crossFrom + crossTo) / 2 : box[crossStart] + box[crossSize] / 2;
  return {
    delta,
    marks: [
      { axis, from: leftEnd, to: target, at },
      { axis, from: target + box[size], to: right[start], at },
    ],
  };
};

const findSnap = (values: number[], targets: number[], threshold: number) => {
  const snaps = values.flatMap((value) => targets.map((target): Snap => ({ delta: target - value, line: target })));
  const inReach = snaps.filter((snap) => Math.abs(snap.delta) <= threshold);
  return inReach.reduce<Snap | null>((best, snap) => {
    return !best || Math.abs(snap.delta) < Math.abs(best.delta) ? snap : best;
  }, null);
};

const findAxisSnap = (axis: 'x' | 'y', box: Box, targets: GuideTargets, threshold: number): AxisSnap | null => {
  const edges = axis === 'x' ? getEdgesX(box) : getEdgesY(box);
  const edge = findSnap(edges, axis === 'x' ? targets.vertical : targets.horizontal, threshold);
  const gap = findEqualGap(box, targets.boxes, axis, threshold);
  const edgeSnap = edge && { delta: edge.delta, lines: [edge.line], gaps: [] };
  const gapSnap = gap && { delta: gap.delta, lines: [], gaps: gap.marks };
  if (edgeSnap && gapSnap) return Math.abs(gapSnap.delta) < Math.abs(edgeSnap.delta) ? gapSnap : edgeSnap;
  return edgeSnap ?? gapSnap;
};

const snapValue = (value: number, targets: number[], threshold: number) => {
  const snap = findSnap([value], targets, threshold);
  return snap ? { value: value + snap.delta, lines: [snap.line] } : { value, lines: [] };
};

const isRotated = (rotation: number) =>
  ((rotation % FULL_TURN_DEGREES) + FULL_TURN_DEGREES) % FULL_TURN_DEGREES > ROTATION_TOLERANCE;

const movesX = (anchor: string) => anchor.includes('left') || anchor.includes('right');

const movesY = (anchor: string) => anchor.includes('top') || anchor.includes('bottom');

const getThreshold = (scale: number) => {
  return SNAP_SCREEN_PX / Math.max(scale, MIN_SCALE);
};

const guideUtils = {
  getUnion,
  findAxisSnap,
  collectTargets,
  snapValue,
  isRotated,
  movesX,
  movesY,
  getThreshold,
};

export { guideUtils, type ActiveGuides, type Box, type GapMark, type GuideTargets };
