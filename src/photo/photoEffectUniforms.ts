import { DUOTONES, EFFECT_COLORS, MAX_REGIONS } from './photoPresets';
import type { CropRect, PhotoEdits } from './photoTypes';

type Rgb = [number, number, number];

const PERCENT = 100;
const RGB_MAX = 255;
const REGION_STRIDE = 4;
const BLACK: Rgb = [0, 0, 0];

const hexToRgb = (hex: string): Rgb => {
  const value = Number.parseInt(hex.slice(1), 16);
  return [((value >> 16) & RGB_MAX) / RGB_MAX, ((value >> 8) & RGB_MAX) / RGB_MAX, (value & RGB_MAX) / RGB_MAX];
};

const getDuotone = ({ effects }: PhotoEdits) => {
  const duotone = DUOTONES.find(({ id }) => id === effects.duotone);
  if (!duotone) return { shadow: BLACK, highlight: BLACK, strength: 0 };

  return {
    shadow: hexToRgb(duotone.shadow),
    highlight: hexToRgb(duotone.highlight),
    strength: effects.duotoneStrength / PERCENT,
  };
};

const getOverlay = ({ effects }: PhotoEdits) => {
  if (!effects.overlayColor) return { color: BLACK, opacity: 0 };

  return { color: hexToRgb(EFFECT_COLORS[effects.overlayColor]), opacity: effects.overlayOpacity / PERCENT };
};

const getRegions = ({ regions }: PhotoEdits) => {
  const rects = new Float32Array(MAX_REGIONS * REGION_STRIDE);
  const params = new Float32Array(MAX_REGIONS * REGION_STRIDE);
  regions.slice(0, MAX_REGIONS).forEach((region, index) => {
    rects.set([region.x, region.y, region.width, region.height], index * REGION_STRIDE);
    params.set(
      [region.kind === 'blur' ? 1 : 0, region.shape === 'ellipse' ? 1 : 0, region.strength / PERCENT, 0],
      index * REGION_STRIDE,
    );
  });
  return { rects, params, count: Math.min(regions.length, MAX_REGIONS) };
};

const getEffectUniforms = (edits: PhotoEdits, crop: CropRect) => ({
  duotone: getDuotone(edits),
  overlay: getOverlay(edits),
  regions: getRegions(edits),
  crop: [crop.x, crop.y, crop.width, crop.height] as const,
});

const photoEffectUniforms = {
  hexToRgb,
  getEffectUniforms,
};

export { photoEffectUniforms };
