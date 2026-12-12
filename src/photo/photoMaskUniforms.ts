import { MAX_MASKS } from './photoPresets';
import type { MaskKind, PhotoMask } from './photoTypes';

const STRIDE = 4;
const PERCENT = 100;
const KIND_CODES: Record<MaskKind, number> = { linear: 0, radial: 1, brush: 2 };

const getGeometry = ({ kind, line, area }: PhotoMask) => {
  if (kind === 'linear') return [line.startX, line.startY, line.endX, line.endY];

  return [area.x + area.width / 2, area.y + area.height / 2, area.width / 2, area.height / 2];
};

const getMaskUniforms = (masks: PhotoMask[], shownIndex: number) => {
  const geometry = new Float32Array(MAX_MASKS * STRIDE);
  const params = new Float32Array(MAX_MASKS * STRIDE);
  const light = new Float32Array(MAX_MASKS * STRIDE);
  const color = new Float32Array(MAX_MASKS * STRIDE);
  const visible = masks.slice(0, MAX_MASKS);
  visible.forEach((mask, index) => {
    const { adjustments } = mask;
    const offset = index * STRIDE;
    geometry.set(getGeometry(mask), offset);
    params.set([KIND_CODES[mask.kind], mask.feather / PERCENT, mask.isInverted ? 1 : 0, index], offset);
    light.set(
      [adjustments.brightness, adjustments.contrast, adjustments.highlights, adjustments.shadows].map(
        (value) => value / PERCENT,
      ),
      offset,
    );
    color.set(
      [adjustments.saturation, adjustments.temperature, adjustments.tint, adjustments.clarity].map(
        (value) => value / PERCENT,
      ),
      offset,
    );
  });
  return { count: visible.length, geometry, params, light, color, shownIndex };
};

const photoMaskUniforms = {
  getMaskUniforms,
};

export { photoMaskUniforms };
