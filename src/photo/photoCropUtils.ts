import { photoGeometryUtils, type Point } from './photoGeometryUtils';
import type { CropRect, PhotoSize } from './photoTypes';

type CropHandle = 'move' | 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';

type CropGeometry = {
  view: PhotoSize;
  straighten: number;
  ratio: number | null;
};

const CORNER_HANDLES: Exclude<CropHandle, 'move'>[] = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'];

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const moveCrop = (start: CropRect, offset: Point, { view, straighten }: CropGeometry) => {
  const x = clamp(start.x + offset.x, 0, 1 - start.width);
  const y = clamp(start.y + offset.y, 0, 1 - start.height);
  const candidates = [
    { ...start, x, y },
    { ...start, x },
    { ...start, y },
  ];
  return candidates.find((candidate) => photoGeometryUtils.isCropInside(candidate, view, straighten)) ?? start;
};

const fitRatio = (width: number, height: number, ratio: number | null, view: PhotoSize) => {
  if (ratio === null) return { width, height };

  const normalizedRatio = (ratio * view.height) / view.width;
  return width / height > normalizedRatio
    ? { width: height * normalizedRatio, height }
    : { width, height: width / normalizedRatio };
};

const resizeCrop = (start: CropRect, handle: Exclude<CropHandle, 'move'>, offset: Point, geometry: CropGeometry) => {
  const { view, straighten, ratio } = geometry;
  const directionX = handle === 'topRight' || handle === 'bottomRight' ? 1 : -1;
  const directionY = handle === 'bottomLeft' || handle === 'bottomRight' ? 1 : -1;
  const anchor = {
    x: directionX > 0 ? start.x : start.x + start.width,
    y: directionY > 0 ? start.y : start.y + start.height,
  };
  const maxWidth = directionX > 0 ? 1 - anchor.x : anchor.x;
  const maxHeight = directionY > 0 ? 1 - anchor.y : anchor.y;
  const minSide = photoGeometryUtils.MIN_CROP_SIDE;
  const wanted = fitRatio(
    clamp(start.width + offset.x * directionX, minSide, maxWidth),
    clamp(start.height + offset.y * directionY, minSide, maxHeight),
    ratio,
    view,
  );
  const limited = fitRatio(Math.min(wanted.width, maxWidth), Math.min(wanted.height, maxHeight), ratio, view);
  const crop = {
    x: directionX > 0 ? anchor.x : anchor.x - limited.width,
    y: directionY > 0 ? anchor.y : anchor.y - limited.height,
    width: limited.width,
    height: limited.height,
  };
  return photoGeometryUtils.shrinkToFit(crop, view, straighten, anchor);
};

const dragCrop = (start: CropRect, handle: CropHandle, offset: Point, geometry: CropGeometry) => {
  if (handle === 'move') return moveCrop(start, offset, geometry);
  return resizeCrop(start, handle, offset, geometry);
};

const photoCropUtils = {
  CORNER_HANDLES,
  dragCrop,
};

export { photoCropUtils, type CropHandle };
