import type { Point } from '../../../photo/photoGeometryUtils';
import { photoMaskUtils } from '../../../photo/photoMaskUtils';
import type { CropRect, MaskLine, PhotoSize } from '../../../photo/photoTypes';

const toPixels = (x: number, y: number, crop: CropRect, size: PhotoSize) => {
  const point = photoMaskUtils.toDisplayPoint({ x, y }, crop);
  return { x: point.x * size.width, y: point.y * size.height };
};

const toPosition = (point: Point) => ({ left: `${point.x}px`, top: `${point.y}px` });

const getGuides = (line: MaskLine, crop: CropRect, size: PhotoSize) => {
  const start = toPixels(line.startX, line.startY, crop, size);
  const end = toPixels(line.endX, line.endY, crop, size);
  const length = Math.hypot(end.x - start.x, end.y - start.y) || 1;
  const reach = Math.hypot(size.width, size.height);
  const normal = { x: (-(end.y - start.y) / length) * reach, y: ((end.x - start.x) / length) * reach };
  const across = (point: Point) => ({
    x1: point.x - normal.x,
    y1: point.y - normal.y,
    x2: point.x + normal.x,
    y2: point.y + normal.y,
  });

  return {
    start,
    end,
    middle: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    startGuide: across(start),
    endGuide: across(end),
  };
};

const lineMaskUtils = {
  getGuides,
  toPosition,
};

export { lineMaskUtils };
