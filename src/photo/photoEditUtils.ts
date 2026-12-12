import { photoCurveUtils } from './photoCurveUtils';
import {
  ADJUSTMENTS,
  DEFAULT_ADJUSTMENTS,
  DEFAULT_CURVES,
  DEFAULT_DECOR,
  DEFAULT_EDITS,
  DEFAULT_EFFECTS,
  DEFAULT_FX,
  DEFAULT_GRADING,
  DEFAULT_RETOUCH,
  MAX_SPOTS,
  DEFAULT_HSL,
  DEFAULT_LEVELS,
  DEFAULT_SKIN,
  DEFAULT_TONING,
  HSL_COLORS,
  HSL_KEYS,
  LEVELS,
  MAX_MASKS,
  GRADE_RANGES,
  MAX_REGIONS,
  MAX_SELECTIVE_COLORS,
  SELECTIVE_KEYS,
  SKIN_KEYS,
} from './photoPresets';
import { photoMaskUtils } from './photoMaskUtils';
import type { Adjustments, ColorGrade, HslAdjustments, PhotoEdits, PhotoStyle } from './photoTypes';

const AUTO_SAMPLE_SIDE = 160;
const AUTO_LOW_PERCENTILE = 0.01;
const AUTO_HIGH_PERCENTILE = 0.99;
const AUTO_LIMIT = 60;
const AUTO_VIBRANCE = 12;
const BLACK_POINT_RANGE = 0.12;
const WHITE_POINT_RANGE = 0.15;
const BRIGHTNESS_RANGE = 0.9;
const LUMA = [0.2126, 0.7152, 0.0722] as const;

const normalizeHsl = (hsl: Partial<HslAdjustments> | undefined): HslAdjustments => {
  return Object.fromEntries(HSL_COLORS.map(({ id }) => [id, { ...DEFAULT_HSL[id], ...hsl?.[id] }])) as HslAdjustments;
};

const normalizeGrading = (grading: Partial<ColorGrade> | undefined): ColorGrade => ({
  ...DEFAULT_GRADING,
  ...grading,
  shadows: { ...DEFAULT_GRADING.shadows, ...grading?.shadows },
  midtones: { ...DEFAULT_GRADING.midtones, ...grading?.midtones },
  highlights: { ...DEFAULT_GRADING.highlights, ...grading?.highlights },
});

const normalize = (edits: Partial<PhotoEdits> | undefined): PhotoEdits => {
  if (!edits) return DEFAULT_EDITS;

  return {
    ...DEFAULT_EDITS,
    ...edits,
    adjustments: { ...DEFAULT_ADJUSTMENTS, ...edits.adjustments },
    curves: { ...DEFAULT_CURVES, ...edits.curves },
    levels: { ...DEFAULT_LEVELS, ...edits.levels },
    hsl: normalizeHsl(edits.hsl),
    toning: {
      highlights: { ...DEFAULT_TONING.highlights, ...edits.toning?.highlights },
      shadows: { ...DEFAULT_TONING.shadows, ...edits.toning?.shadows },
      balance: edits.toning?.balance ?? DEFAULT_TONING.balance,
    },
    filter: edits.filter ?? null,
    effects: { ...DEFAULT_EFFECTS, ...edits.effects },
    decor: { ...DEFAULT_DECOR, ...edits.decor },
    regions: (edits.regions ?? []).slice(0, MAX_REGIONS),
    masks: (edits.masks ?? []).slice(0, MAX_MASKS).map(photoMaskUtils.normalize),
    grading: normalizeGrading(edits.grading),
    skin: { ...DEFAULT_SKIN, ...edits.skin },
    selectiveColors: (edits.selectiveColors ?? []).slice(0, MAX_SELECTIVE_COLORS),
    lut: edits.lut ?? null,
    fx: { ...DEFAULT_FX, ...edits.fx },
    retouch: { ...DEFAULT_RETOUCH, ...edits.retouch, spots: (edits.retouch?.spots ?? []).slice(0, MAX_SPOTS) },
  };
};

const hasAdjustments = (adjustments: Adjustments) => ADJUSTMENTS.some(({ key }) => adjustments[key] !== 0);

const hasGeometry = (edits: PhotoEdits) => {
  const { crop } = edits;
  const isFullCrop = crop.x === 0 && crop.y === 0 && crop.width === 1 && crop.height === 1;
  return !isFullCrop || edits.quarterTurns !== 0 || edits.straighten !== 0 || edits.flipX || edits.flipY;
};

const hasHsl = (hsl: HslAdjustments) => HSL_COLORS.some(({ id }) => HSL_KEYS.some((key) => hsl[id][key] !== 0));

const hasEffects = ({ effects }: PhotoEdits) => {
  return (
    (effects.duotone !== null && effects.duotoneStrength > 0) ||
    (effects.overlayColor !== null && effects.overlayOpacity > 0)
  );
};

const hasGrading = ({ grading, skin, selectiveColors, lut }: PhotoEdits) =>
  GRADE_RANGES.some((range) => grading[range].amount !== 0 || grading[range].luminance !== 0) ||
  SKIN_KEYS.some((key) => skin[key] !== 0) ||
  selectiveColors.some((color) => SELECTIVE_KEYS.some((key) => color[key] !== 0)) ||
  Boolean(lut?.strength);

const hasFx = ({ fx }: PhotoEdits) =>
  fx.blur > 0 ||
  fx.aberration > 0 ||
  fx.glitch > 0 ||
  fx.halftone > 0 ||
  (fx.leak !== null && fx.leakStrength > 0) ||
  fx.dust > 0 ||
  fx.scratches > 0;

const hasRetouch = ({ retouch }: PhotoEdits) =>
  retouch.vertical !== 0 || retouch.horizontal !== 0 || retouch.smoothing > 0 || retouch.spots.length > 0;

const hasColorWork = (edits: PhotoEdits) => {
  const { levels, toning } = edits;
  return (
    hasAdjustments(edits.adjustments) ||
    photoCurveUtils.hasCurves(edits.curves) ||
    LEVELS.some(({ key }) => levels[key] !== 0) ||
    hasHsl(edits.hsl) ||
    toning.highlights.saturation !== 0 ||
    toning.shadows.saturation !== 0 ||
    Boolean(edits.filter?.strength) ||
    hasEffects(edits) ||
    edits.regions.length > 0 ||
    edits.masks.some(photoMaskUtils.isActive) ||
    hasGrading(edits) ||
    hasFx(edits)
  );
};

const hasDecor = ({ decor }: PhotoEdits) => decor.shadowOpacity > 0 || decor.glowSize > 0 || decor.outlineWidth > 0;

const needsProcessing = (edits: PhotoEdits) => hasGeometry(edits) || hasColorWork(edits) || hasRetouch(edits);

const isDefault = (edits: PhotoEdits) => !needsProcessing(edits) && !hasDecor(edits);

const getStyle = (edits: PhotoEdits): PhotoStyle => {
  const { adjustments, curves, levels, hsl, toning, filter, effects, grading, skin } = edits;
  return { adjustments, curves, levels, hsl, toning, filter, effects, grading, skin };
};

const withStyle = (edits: PhotoEdits, style: PhotoStyle): PhotoEdits => ({ ...edits, ...getStyle(normalize(style)) });

const withoutColor = (edits: PhotoEdits): PhotoEdits => ({
  ...withStyle(edits, getStyle(DEFAULT_EDITS)),
  regions: [],
  masks: [],
  selectiveColors: [],
  lut: null,
  fx: DEFAULT_FX,
  retouch: { ...edits.retouch, smoothing: 0, spots: [] },
});

const readLevels = (source: HTMLImageElement) => {
  const factor = Math.min(1, AUTO_SAMPLE_SIDE / Math.max(source.naturalWidth, source.naturalHeight));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(source.naturalWidth * factor));
  canvas.height = Math.max(1, Math.round(source.naturalHeight * factor));
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) return null;

  context.drawImage(source, 0, 0, canvas.width, canvas.height);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const levels: number[] = [];
  for (let index = 0; index < data.length; index += 4) {
    levels.push((data[index] * LUMA[0] + data[index + 1] * LUMA[1] + data[index + 2] * LUMA[2]) / 255);
  }
  return levels.sort((first, second) => first - second);
};

const clampAuto = (value: number) => Math.round(Math.max(-AUTO_LIMIT, Math.min(AUTO_LIMIT, value)));

const getAutoAdjustments = (source: HTMLImageElement, adjustments: Adjustments): Adjustments => {
  const levels = readLevels(source);
  if (!levels?.length) return adjustments;

  const low = levels[Math.floor(levels.length * AUTO_LOW_PERCENTILE)];
  const high = levels[Math.floor(levels.length * AUTO_HIGH_PERCENTILE)];
  const mean = levels.reduce((sum, level) => sum + level, 0) / levels.length;
  const blacks = clampAuto((-(low - 0.01) / BLACK_POINT_RANGE) * 100);
  const whites = clampAuto(((1 - high - 0.01) / WHITE_POINT_RANGE) * 100);
  const blackPoint = (-blacks / 100) * BLACK_POINT_RANGE;
  const whitePoint = 1 - (whites / 100) * WHITE_POINT_RANGE;
  const leveledMean = Math.min(0.95, Math.max(0.05, (mean - blackPoint) / (whitePoint - blackPoint)));
  const exponent = Math.log(0.5) / Math.log(leveledMean);
  const brightness = clampAuto((-Math.log2(exponent) / BRIGHTNESS_RANGE) * 100);

  return { ...adjustments, brightness, whites, blacks, vibrance: AUTO_VIBRANCE };
};

const photoEditUtils = {
  normalize,
  isDefault,
  hasColorWork,
  hasDecor,
  needsProcessing,
  getStyle,
  withStyle,
  withoutColor,
  getAutoAdjustments,
};

export { photoEditUtils };
