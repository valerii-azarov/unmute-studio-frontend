import { ASPECTS } from './photoPresets';
import type { AspectId, CropRect, PhotoEdits, PhotoSize, QuarterTurns, RetouchSpot } from './photoTypes';

type Point = {
  x: number;
  y: number;
};

type Affine = [number, number, number, number, number, number];

const FULL_CROP: CropRect = { x: 0, y: 0, width: 1, height: 1 };
const MIN_CROP_SIDE = 0.06;
const DEGREES_TO_RADIANS = Math.PI / 180;
const EPSILON = 1e-6;

const multiply = (outer: Affine, inner: Affine): Affine => {
  const [a1, b1, c1, d1, e1, f1] = outer;
  const [a2, b2, c2, d2, e2, f2] = inner;
  return [
    a1 * a2 + c1 * b2,
    b1 * a2 + d1 * b2,
    a1 * c2 + c1 * d2,
    b1 * c2 + d1 * d2,
    a1 * e2 + c1 * f2 + e1,
    b1 * e2 + d1 * f2 + f1,
  ];
};

const compose = (...steps: Affine[]) => steps.reduce((result, step) => multiply(step, result));

const translate = (x: number, y: number): Affine => [1, 0, 0, 1, x, y];

const scale = (x: number, y: number): Affine => [x, 0, 0, y, 0, 0];

const rotate = (radians: number): Affine => {
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  return [cos, sin, -sin, cos, 0, 0];
};

const apply = ([a, b, c, d, e, f]: Affine, { x, y }: Point): Point => ({ x: a * x + c * y + e, y: b * x + d * y + f });

const getViewSize = (source: PhotoSize, quarterTurns: QuarterTurns): PhotoSize => {
  return quarterTurns % 2 === 0 ? source : { width: source.height, height: source.width };
};

const getUnturn = (source: PhotoSize, quarterTurns: QuarterTurns): Affine => {
  switch (quarterTurns) {
    case 0:
      return [1, 0, 0, 1, 0, 0];
    case 1:
      return [0, -1, 1, 0, 0, source.height];
    case 2:
      return [-1, 0, 0, -1, source.width, source.height];
    case 3:
      return [0, 1, -1, 0, source.width, 0];
  }
};

const getUnrotate = (view: PhotoSize, straighten: number) => {
  const centerX = view.width / 2;
  const centerY = view.height / 2;
  return compose(translate(-centerX, -centerY), rotate(-straighten * DEGREES_TO_RADIANS), translate(centerX, centerY));
};

const getUnflip = (view: PhotoSize, { flipX, flipY }: Pick<PhotoEdits, 'flipX' | 'flipY'>) => {
  return compose(scale(flipX ? -1 : 1, flipY ? -1 : 1), translate(flipX ? view.width : 0, flipY ? view.height : 0));
};

const getSampleMatrix = (source: PhotoSize, edits: PhotoEdits, crop: CropRect) => {
  const view = getViewSize(source, edits.quarterTurns);
  return compose(
    scale(crop.width * view.width, crop.height * view.height),
    translate(crop.x * view.width, crop.y * view.height),
    getUnrotate(view, edits.straighten),
    getUnflip(view, edits),
    getUnturn(source, edits.quarterTurns),
    scale(1 / source.width, 1 / source.height),
  );
};

const getCorners = ({ x, y, width, height }: CropRect, view: PhotoSize): Point[] => {
  const left = x * view.width;
  const top = y * view.height;
  const right = (x + width) * view.width;
  const bottom = (y + height) * view.height;
  return [
    { x: left, y: top },
    { x: right, y: top },
    { x: right, y: bottom },
    { x: left, y: bottom },
  ];
};

const isInside = ({ x, y }: Point, view: PhotoSize) => {
  return x >= -EPSILON && y >= -EPSILON && x <= view.width + EPSILON && y <= view.height + EPSILON;
};

const isCropInside = (crop: CropRect, view: PhotoSize, straighten: number) => {
  const unrotate = getUnrotate(view, straighten);
  return getCorners(crop, view).every((corner) => isInside(apply(unrotate, corner), view));
};

const scaleCrop = (crop: CropRect, factor: number, anchor: Point): CropRect => {
  return {
    x: anchor.x + (crop.x - anchor.x) * factor,
    y: anchor.y + (crop.y - anchor.y) * factor,
    width: crop.width * factor,
    height: crop.height * factor,
  };
};

const shrinkToFit = (crop: CropRect, view: PhotoSize, straighten: number, anchor: Point) => {
  if (isCropInside(crop, view, straighten)) return crop;

  let low = 0;
  let high = 1;
  for (let step = 0; step < 24; step += 1) {
    const middle = (low + high) / 2;
    if (isCropInside(scaleCrop(crop, middle, anchor), view, straighten)) low = middle;
    else high = middle;
  }
  return scaleCrop(crop, low, anchor);
};

const getCenter = (crop: CropRect): Point => ({ x: crop.x + crop.width / 2, y: crop.y + crop.height / 2 });

const fitCrop = (crop: CropRect, view: PhotoSize, straighten: number) => {
  const centered = isCropInside({ ...crop, width: EPSILON, height: EPSILON, ...getCenter(crop) }, view, straighten)
    ? crop
    : { ...crop, x: 0.5 - crop.width / 2, y: 0.5 - crop.height / 2 };
  return shrinkToFit(centered, view, straighten, getCenter(centered));
};

const getAspectRatio = (aspect: AspectId, view: PhotoSize) => {
  if (aspect === 'original') return view.width / view.height;
  return ASPECTS.find((item) => item.id === aspect)?.ratio ?? null;
};

const getCropRatio = (crop: CropRect, view: PhotoSize) => (crop.width * view.width) / (crop.height * view.height);

const createCropForRatio = (ratio: number | null, view: PhotoSize, straighten: number) => {
  if (ratio === null) return fitCrop(FULL_CROP, view, straighten);

  const viewRatio = view.width / view.height;
  const width = ratio > viewRatio ? 1 : ratio / viewRatio;
  const height = ratio > viewRatio ? viewRatio / ratio : 1;
  return fitCrop({ x: (1 - width) / 2, y: (1 - height) / 2, width, height }, view, straighten);
};

const turnCrop = ({ x, y, width, height }: CropRect): CropRect => ({
  x: 1 - y - height,
  y: x,
  width: height,
  height: width,
});

const turnSpot = (spot: RetouchSpot): RetouchSpot => ({
  ...spot,
  targetX: 1 - spot.targetY,
  targetY: spot.targetX,
  sourceX: 1 - spot.sourceY,
  sourceY: spot.sourceX,
});

const flipSpot = (spot: RetouchSpot, axis: 'x' | 'y'): RetouchSpot => {
  if (axis === 'x') return { ...spot, targetX: 1 - spot.targetX, sourceX: 1 - spot.sourceX };
  return { ...spot, targetY: 1 - spot.targetY, sourceY: 1 - spot.sourceY };
};

const turnEdits = (edits: PhotoEdits): PhotoEdits => {
  const keepsAspect = edits.aspect === 'free' || edits.aspect === 'original' || edits.aspect === '1:1';
  return {
    ...edits,
    quarterTurns: ((edits.quarterTurns + 1) % 4) as QuarterTurns,
    flipX: edits.flipY,
    flipY: edits.flipX,
    crop: turnCrop(edits.crop),
    aspect: keepsAspect ? edits.aspect : 'free',
    regions: edits.regions.map((region) => ({ ...region, ...turnCrop(region) })),
    retouch: {
      ...edits.retouch,
      vertical: -edits.retouch.horizontal,
      horizontal: edits.retouch.vertical,
      spots: edits.retouch.spots.map(turnSpot),
    },
  };
};

const flipRect = <T extends CropRect>(rect: T, axis: 'x' | 'y'): T => {
  return axis === 'x' ? { ...rect, x: 1 - rect.x - rect.width } : { ...rect, y: 1 - rect.y - rect.height };
};

const flipEdits = (edits: PhotoEdits, axis: 'x' | 'y'): PhotoEdits => {
  return {
    ...edits,
    flipX: axis === 'x' ? !edits.flipX : edits.flipX,
    flipY: axis === 'y' ? !edits.flipY : edits.flipY,
    straighten: -edits.straighten,
    crop: flipRect(edits.crop, axis),
    regions: edits.regions.map((region) => flipRect(region, axis)),
    retouch: {
      ...edits.retouch,
      vertical: axis === 'y' ? -edits.retouch.vertical : edits.retouch.vertical,
      horizontal: axis === 'x' ? -edits.retouch.horizontal : edits.retouch.horizontal,
      spots: edits.retouch.spots.map((spot) => flipSpot(spot, axis)),
    },
  };
};

const getOutputSize = (source: PhotoSize, edits: PhotoEdits, crop: CropRect, maxSide: number): PhotoSize => {
  const view = getViewSize(source, edits.quarterTurns);
  const width = crop.width * view.width;
  const height = crop.height * view.height;
  const factor = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * factor)), height: Math.max(1, Math.round(height * factor)) };
};

const toGlMatrix = ([a, b, c, d, e, f]: Affine) => new Float32Array([a, b, 0, c, d, 0, e, f, 1]);

const toCanvasTransform = (source: PhotoSize, edits: PhotoEdits, crop: CropRect, output: PhotoSize) => {
  const view = getViewSize(source, edits.quarterTurns);
  const centerX = view.width / 2;
  const centerY = view.height / 2;
  const turn = (() => {
    switch (edits.quarterTurns) {
      case 0:
        return translate(0, 0);
      case 1:
        return compose(rotate(Math.PI / 2), translate(source.height, 0));
      case 2:
        return compose(rotate(Math.PI), translate(source.width, source.height));
      case 3:
        return compose(rotate(-Math.PI / 2), translate(0, source.width));
    }
  })();
  return compose(
    turn,
    scale(edits.flipX ? -1 : 1, edits.flipY ? -1 : 1),
    translate(edits.flipX ? view.width : 0, edits.flipY ? view.height : 0),
    translate(-centerX, -centerY),
    rotate(edits.straighten * DEGREES_TO_RADIANS),
    translate(centerX, centerY),
    translate(-crop.x * view.width, -crop.y * view.height),
    scale(output.width / (crop.width * view.width), output.height / (crop.height * view.height)),
  );
};

const photoGeometryUtils = {
  FULL_CROP,
  MIN_CROP_SIDE,
  getViewSize,
  getSampleMatrix,
  isCropInside,
  shrinkToFit,
  fitCrop,
  getAspectRatio,
  getCropRatio,
  createCropForRatio,
  turnEdits,
  flipEdits,
  getOutputSize,
  toGlMatrix,
  toCanvasTransform,
};

export { photoGeometryUtils, type Point };
