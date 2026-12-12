import type { Point } from '../../../photo/photoGeometryUtils';
import { photoMaskUtils } from '../../../photo/photoMaskUtils';
import { photoPerspectiveUtils } from '../../../photo/photoPerspectiveUtils';
import type { CropRect, PhotoRetouch, PhotoSize, RetouchSpot } from '../../../photo/photoTypes';

type SpotShapeOptions = {
  retouch: PhotoRetouch;
  crop: CropRect;
  size: PhotoSize;
  viewLongSide: number;
};

const PERCENT = 100;

const toPixels = (imagePoint: Point, { retouch, crop, size }: SpotShapeOptions) => {
  const display = photoMaskUtils.toDisplayPoint(photoPerspectiveUtils.toViewPoint(retouch, imagePoint), crop);
  return { x: display.x * size.width, y: display.y * size.height };
};

const getSpotShape = (spot: RetouchSpot, options: SpotShapeOptions) => ({
  id: spot.id,
  target: toPixels({ x: spot.targetX, y: spot.targetY }, options),
  source: toPixels({ x: spot.sourceX, y: spot.sourceY }, options),
  radius: (spot.size / PERCENT) * options.viewLongSide,
});

const getShapes = (options: SpotShapeOptions) => options.retouch.spots.map((spot) => getSpotShape(spot, options));

const toPosition = (point: Point) => ({ left: `${point.x}px`, top: `${point.y}px` });

const spotOverlayUtils = {
  getShapes,
  toPosition,
};

export { spotOverlayUtils };
