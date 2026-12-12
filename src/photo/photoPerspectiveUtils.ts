import type { Point } from './photoGeometryUtils';
import type { PhotoRetouch } from './photoTypes';

type Homography = [number, number, number, number, number, number, number, number, number];

const IDENTITY: Homography = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const PERCENT = 100;
const MAX_INSET = 0.25;
const EPSILON = 1e-9;

const getQuad = ({ vertical, horizontal }: Pick<PhotoRetouch, 'vertical' | 'horizontal'>) => {
  const verticalInset = (Math.abs(vertical) / PERCENT) * MAX_INSET;
  const horizontalInset = (Math.abs(horizontal) / PERCENT) * MAX_INSET;
  const topInset = vertical > 0 ? verticalInset : 0;
  const bottomInset = vertical < 0 ? verticalInset : 0;
  const rightInset = horizontal > 0 ? horizontalInset : 0;
  const leftInset = horizontal < 0 ? horizontalInset : 0;
  return [
    { x: topInset, y: leftInset },
    { x: 1 - topInset, y: rightInset },
    { x: 1 - bottomInset, y: 1 - rightInset },
    { x: bottomInset, y: 1 - leftInset },
  ];
};

const getHomography = (retouch: Pick<PhotoRetouch, 'vertical' | 'horizontal'>): Homography => {
  if (retouch.vertical === 0 && retouch.horizontal === 0) return IDENTITY;

  const [p0, p1, p2, p3] = getQuad(retouch);
  const dx1 = p1.x - p2.x;
  const dx2 = p3.x - p2.x;
  const dx3 = p0.x - p1.x + p2.x - p3.x;
  const dy1 = p1.y - p2.y;
  const dy2 = p3.y - p2.y;
  const dy3 = p0.y - p1.y + p2.y - p3.y;
  const denominator = dx1 * dy2 - dx2 * dy1;
  const g = (dx3 * dy2 - dx2 * dy3) / denominator;
  const h = (dx1 * dy3 - dx3 * dy1) / denominator;
  return [
    p1.x - p0.x + g * p1.x,
    p3.x - p0.x + h * p3.x,
    p0.x,
    p1.y - p0.y + g * p1.y,
    p3.y - p0.y + h * p3.y,
    p0.y,
    g,
    h,
    1,
  ];
};

const apply = ([a, b, c, d, e, f, g, h, i]: Homography, { x, y }: Point): Point => {
  const w = g * x + h * y + i;
  return { x: (a * x + b * y + c) / w, y: (d * x + e * y + f) / w };
};

const invert = ([a, b, c, d, e, f, g, h, i]: Homography): Homography => {
  const determinant = a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
  const factor = 1 / (Math.abs(determinant) < EPSILON ? EPSILON : determinant);
  return [
    (e * i - f * h) * factor,
    (c * h - b * i) * factor,
    (b * f - c * e) * factor,
    (f * g - d * i) * factor,
    (a * i - c * g) * factor,
    (c * d - a * f) * factor,
    (d * h - e * g) * factor,
    (b * g - a * h) * factor,
    (a * e - b * d) * factor,
  ];
};

const toImagePoint = (retouch: PhotoRetouch, point: Point) => apply(getHomography(retouch), point);

const toViewPoint = (retouch: PhotoRetouch, point: Point) => apply(invert(getHomography(retouch)), point);

const toGlMatrix = ([a, b, c, d, e, f, g, h, i]: Homography) => new Float32Array([a, d, g, b, e, h, c, f, i]);

const photoPerspectiveUtils = {
  getHomography,
  toImagePoint,
  toViewPoint,
  toGlMatrix,
};

export { photoPerspectiveUtils };
