import type { ShapeKind } from '../../../design/types';

const STAR_INNER_RATIO = 0.45;
const BADGE_INNER_RATIO = 0.86;
const ARROW_SHAFT_TOP = 0.28;
const ARROW_SHAFT_BOTTOM = 0.72;
const ARROW_HEAD_SHARE = 0.45;
const ARROW_HEAD_HEIGHT_RATIO = 0.9;
const BUBBLE_BODY_SHARE = 0.8;
const BUBBLE_TAIL_LEFT = 0.24;
const BUBBLE_TAIL_TIP = 0.18;
const BUBBLE_TAIL_RIGHT = 0.42;
const START_ANGLE = -Math.PI / 2;

type Point = {
  x: number;
  y: number;
};

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type PolygonShape = Exclude<ShapeKind, 'rect' | 'ellipse' | 'line'>;

const DEFAULT_SIDES: Record<PolygonShape, number> = {
  triangle: 3,
  polygon: 6,
  star: 5,
  arrow: 7,
  bubble: 7,
  badge: 18,
};

const getRadial = (box: Box, count: number, innerRatio: number | null) => {
  const centerX = box.x + box.width / 2;
  const centerY = box.y + box.height / 2;
  const total = innerRatio === null ? count : count * 2;
  return Array.from({ length: total }, (_, index): Point => {
    const ratio = innerRatio !== null && index % 2 === 1 ? innerRatio : 1;
    const angle = START_ANGLE + (index * Math.PI * 2) / total;
    return {
      x: centerX + (Math.cos(angle) * box.width * ratio) / 2,
      y: centerY + (Math.sin(angle) * box.height * ratio) / 2,
    };
  });
};

const getArrow = ({ x, y, width, height }: Box): Point[] => {
  const head = Math.min(width * ARROW_HEAD_SHARE, height * ARROW_HEAD_HEIGHT_RATIO);
  const neck = x + width - head;
  const top = y + height * ARROW_SHAFT_TOP;
  const bottom = y + height * ARROW_SHAFT_BOTTOM;
  return [
    { x, y: top },
    { x: neck, y: top },
    { x: neck, y },
    { x: x + width, y: y + height / 2 },
    { x: neck, y: y + height },
    { x: neck, y: bottom },
    { x, y: bottom },
  ];
};

const getBubble = ({ x, y, width, height }: Box): Point[] => {
  const body = y + height * BUBBLE_BODY_SHARE;
  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: body },
    { x: x + width * BUBBLE_TAIL_RIGHT, y: body },
    { x: x + width * BUBBLE_TAIL_TIP, y: y + height },
    { x: x + width * BUBBLE_TAIL_LEFT, y: body },
    { x, y: body },
  ];
};

const getPoints = (shape: PolygonShape, box: Box, sides?: number): Point[] => {
  const count = sides ?? DEFAULT_SIDES[shape];
  switch (shape) {
    case 'triangle':
      return [
        { x: box.x + box.width / 2, y: box.y },
        { x: box.x + box.width, y: box.y + box.height },
        { x: box.x, y: box.y + box.height },
      ];
    case 'polygon':
      return getRadial(box, count, null);
    case 'star':
      return getRadial(box, count, STAR_INNER_RATIO);
    case 'badge':
      return getRadial(box, count, BADGE_INNER_RATIO);
    case 'arrow':
      return getArrow(box);
    case 'bubble':
      return getBubble(box);
  }
};

const getDistance = (from: Point, to: Point) => Math.hypot(to.x - from.x, to.y - from.y);

const getCornerRadius = (previous: Point, corner: Point, next: Point, radius: number) => {
  const toPrevious = { x: previous.x - corner.x, y: previous.y - corner.y };
  const toNext = { x: next.x - corner.x, y: next.y - corner.y };
  const cosine =
    (toPrevious.x * toNext.x + toPrevious.y * toNext.y) /
    (getDistance(previous, corner) * getDistance(corner, next) || 1);
  const halfAngle = Math.acos(Math.max(-1, Math.min(1, cosine))) / 2;
  const maxTangent = Math.min(getDistance(previous, corner), getDistance(corner, next)) / 2;
  return Math.max(0, Math.min(radius, maxTangent * Math.tan(halfAngle)));
};

type PathContext = {
  moveTo: (x: number, y: number) => void;
  arcTo: (x1: number, y1: number, x2: number, y2: number, radius: number) => void;
  closePath: () => void;
};

const traceRounded = (context: PathContext, points: Point[], radius: number) => {
  const count = points.length;
  const start = { x: (points[count - 1].x + points[0].x) / 2, y: (points[count - 1].y + points[0].y) / 2 };
  context.moveTo(start.x, start.y);
  points.forEach((corner, index) => {
    const previous = points[(index - 1 + count) % count];
    const next = points[(index + 1) % count];
    context.arcTo(corner.x, corner.y, next.x, next.y, getCornerRadius(previous, corner, next, radius));
  });
  context.closePath();
};

const isPolygonShape = (shape: ShapeKind): shape is PolygonShape => shape in DEFAULT_SIDES;

const shapeGeometryUtils = {
  DEFAULT_SIDES,
  getPoints,
  traceRounded,
  isPolygonShape,
};

export { shapeGeometryUtils, type PolygonShape };
