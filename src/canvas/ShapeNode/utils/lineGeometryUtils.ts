import type { LineDash, ShapeElement } from '../../../design/types';

const MIN_THICKNESS = 1;
const DASH_LENGTH = 3;
const DASH_GAP = 2;
const DOT_GAP = 2;
const DOT_LENGTH = 0.001;
const ARROW_HEAD_RATIO = 3.2;
const ARROW_HEAD_MIN = 14;

const getThickness = (element: Pick<ShapeElement, 'height' | 'bend'>) => {
  return Math.max(element.height - Math.abs(element.bend ?? 0), MIN_THICKNESS);
};

const getPoints = (width: number, height: number, thickness: number, bend: number) => {
  if (!bend) return [0, height / 2, width, height / 2];

  const edgeY = bend > 0 ? height - thickness / 2 : thickness / 2;
  const middleY = bend > 0 ? thickness / 2 : height - thickness / 2;
  return [0, edgeY, width / 2, middleY, width, edgeY];
};

const getDash = (dash: LineDash | undefined, thickness: number) => {
  if (dash === 'dashed') return [thickness * DASH_LENGTH, thickness * DASH_GAP];
  if (dash === 'dotted') return [DOT_LENGTH, thickness * DOT_GAP];
  return undefined;
};

const getArrowHead = (thickness: number) => Math.max(thickness * ARROW_HEAD_RATIO, ARROW_HEAD_MIN);

const lineGeometryUtils = {
  getThickness,
  getPoints,
  getDash,
  getArrowHead,
};

export { lineGeometryUtils };
