import type { Point } from './photoGeometryUtils';
import { DEFAULT_MASK_ADJUSTMENTS, MASK_ADJUSTMENT_KEYS } from './photoPresets';
import type { BrushStroke, CropRect, MaskKind, MaskLine, PhotoMask } from './photoTypes';

type LineHandle = 'start' | 'end' | 'move';

const START_SHARE = 0.5;
const LINE_START_SHARE = 0.3;
const LINE_END_SHARE = 0.7;
const DEFAULT_FEATHER = 50;
const DEFAULT_BRUSH_SIZE = 0.08;
const MAX_POINTS_PER_MASK = 6000;
const POINT_PRECISION = 1000;
const MIN_POINT_STEP = 0.004;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const roundPoint = (value: number) => Math.round(clamp(value, 0, 1) * POINT_PRECISION) / POINT_PRECISION;

const createArea = (crop: CropRect): CropRect => {
  const width = crop.width * START_SHARE;
  const height = crop.height * START_SHARE;
  return { x: crop.x + (crop.width - width) / 2, y: crop.y + (crop.height - height) / 2, width, height };
};

const createLine = (crop: CropRect): MaskLine => {
  const centerX = crop.x + crop.width / 2;
  return {
    startX: centerX,
    startY: crop.y + crop.height * LINE_START_SHARE,
    endX: centerX,
    endY: crop.y + crop.height * LINE_END_SHARE,
  };
};

const createMask = (id: string, kind: MaskKind, crop: CropRect): PhotoMask => ({
  id,
  kind,
  area: createArea(crop),
  line: createLine(crop),
  feather: DEFAULT_FEATHER,
  isInverted: false,
  strokes: [],
  adjustments: DEFAULT_MASK_ADJUSTMENTS,
});

const normalize = (mask: PhotoMask): PhotoMask => ({
  ...mask,
  strokes: mask.strokes ?? [],
  adjustments: { ...DEFAULT_MASK_ADJUSTMENTS, ...mask.adjustments },
});

const hasAdjustments = (mask: PhotoMask) => MASK_ADJUSTMENT_KEYS.some((key) => mask.adjustments[key] !== 0);

const isActive = (mask: PhotoMask) => hasAdjustments(mask) && (mask.kind !== 'brush' || mask.strokes.length > 0);

const moveLinePoint = (line: MaskLine, handle: LineHandle, offset: Point): MaskLine => {
  if (handle === 'start') return { ...line, startX: line.startX + offset.x, startY: line.startY + offset.y };
  if (handle === 'end') return { ...line, endX: line.endX + offset.x, endY: line.endY + offset.y };

  return {
    startX: line.startX + offset.x,
    startY: line.startY + offset.y,
    endX: line.endX + offset.x,
    endY: line.endY + offset.y,
  };
};

const countPoints = (strokes: BrushStroke[]) => strokes.reduce((sum, stroke) => sum + stroke.points.length, 0);

const startStroke = (mask: PhotoMask, point: Point, size: number, isErasing: boolean): PhotoMask => {
  if (countPoints(mask.strokes) >= MAX_POINTS_PER_MASK) return mask;

  const stroke = { size, isErasing, points: [roundPoint(point.x), roundPoint(point.y)] };
  return { ...mask, strokes: [...mask.strokes, stroke] };
};

const extendStroke = (mask: PhotoMask, point: Point): PhotoMask => {
  const last = mask.strokes.at(-1);
  if (!last || countPoints(mask.strokes) >= MAX_POINTS_PER_MASK) return mask;

  const lastX = last.points[last.points.length - 2];
  const lastY = last.points[last.points.length - 1];
  if (Math.hypot(point.x - lastX, point.y - lastY) < MIN_POINT_STEP) return mask;

  const stroke = { ...last, points: [...last.points, roundPoint(point.x), roundPoint(point.y)] };
  return { ...mask, strokes: [...mask.strokes.slice(0, -1), stroke] };
};

const toViewPoint = (display: Point, crop: CropRect): Point => ({
  x: crop.x + display.x * crop.width,
  y: crop.y + display.y * crop.height,
});

const toDisplayPoint = (view: Point, crop: CropRect): Point => ({
  x: (view.x - crop.x) / crop.width,
  y: (view.y - crop.y) / crop.height,
});

const photoMaskUtils = {
  DEFAULT_BRUSH_SIZE,
  DEFAULT_FEATHER,
  createMask,
  normalize,
  isActive,
  hasAdjustments,
  moveLinePoint,
  startStroke,
  extendStroke,
  toViewPoint,
  toDisplayPoint,
};

export type { LineHandle };
export { photoMaskUtils };
