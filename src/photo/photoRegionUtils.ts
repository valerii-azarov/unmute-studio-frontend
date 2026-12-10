import type { CropHandle } from './photoCropUtils';
import type { CropRect, PhotoRegion, RegionKind } from './photoTypes';

type Offset = {
  x: number;
  y: number;
};

const START_SHARE = 0.36;
const MIN_SIZE = 0.03;
const DEFAULT_STRENGTH = 60;

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const createRegion = (id: string, kind: RegionKind, crop: CropRect): PhotoRegion => {
  const width = crop.width * START_SHARE;
  const height = crop.height * START_SHARE;
  return {
    id,
    kind,
    shape: kind === 'blur' ? 'ellipse' : 'rect',
    x: crop.x + (crop.width - width) / 2,
    y: crop.y + (crop.height - height) / 2,
    width,
    height,
    strength: DEFAULT_STRENGTH,
  };
};

const moveRegion = (region: PhotoRegion, offset: Offset): PhotoRegion => ({
  ...region,
  x: clamp(region.x + offset.x, 0, 1 - region.width),
  y: clamp(region.y + offset.y, 0, 1 - region.height),
});

const resizeEdge = (start: number, end: number, moved: number, isStart: boolean) => {
  if (isStart) {
    const next = clamp(moved, 0, end - MIN_SIZE);
    return { start: next, size: end - next };
  }
  const next = clamp(moved, start + MIN_SIZE, 1);
  return { start, size: next - start };
};

const dragRegion = (region: PhotoRegion, handle: CropHandle, offset: Offset): PhotoRegion => {
  if (handle === 'move') return moveRegion(region, offset);

  const isLeft = handle === 'topLeft' || handle === 'bottomLeft';
  const isTop = handle === 'topLeft' || handle === 'topRight';
  const right = region.x + region.width;
  const bottom = region.y + region.height;
  const horizontal = resizeEdge(region.x, right, (isLeft ? region.x : right) + offset.x, isLeft);
  const vertical = resizeEdge(region.y, bottom, (isTop ? region.y : bottom) + offset.y, isTop);
  return { ...region, x: horizontal.start, width: horizontal.size, y: vertical.start, height: vertical.size };
};

const toDisplayRect = (region: PhotoRegion, crop: CropRect): CropRect => ({
  x: (region.x - crop.x) / crop.width,
  y: (region.y - crop.y) / crop.height,
  width: region.width / crop.width,
  height: region.height / crop.height,
});

const photoRegionUtils = {
  createRegion,
  dragRegion,
  toDisplayRect,
};

export { photoRegionUtils };
