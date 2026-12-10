import { FILTERS } from './photoFilters';
import { ADJUSTMENT_MAX, ADJUSTMENTS } from './photoPresets';
import type { Adjustments, CurvePoint, FilterId, FilterLook, PhotoEdits, Toning, ToningRange } from './photoTypes';

type ResolvedEdits = {
  edits: PhotoEdits;
  filterCurve: CurvePoint[] | null;
};

const PERCENT = 100;
const TONING_RANGES: ToningRange[] = ['highlights', 'shadows'];

const findLook = (id: FilterId) => FILTERS.find((filter) => filter.id === id)?.look ?? null;

const mixAdjustments = (adjustments: Adjustments, look: FilterLook, strength: number): Adjustments => {
  const mixed = { ...adjustments };
  ADJUSTMENTS.forEach(({ key, min }) => {
    const added = (look.adjustments[key] ?? 0) * strength;
    mixed[key] = Math.max(min, Math.min(ADJUSTMENT_MAX, adjustments[key] + added));
  });
  return mixed;
};

const mixToning = (toning: Toning, look: FilterLook, strength: number): Toning => {
  const mixed = { ...toning };
  TONING_RANGES.forEach((range) => {
    const tone = look.toning?.[range];
    if (!tone || toning[range].saturation !== 0) return;

    mixed[range] = { hue: tone.hue, saturation: tone.saturation * strength };
  });
  return mixed;
};

const scaleCurve = (curve: CurvePoint[], strength: number) => {
  return curve.map((point) => ({ x: point.x, y: point.x + (point.y - point.x) * strength }));
};

const resolve = (edits: PhotoEdits): ResolvedEdits => {
  const look = edits.filter ? findLook(edits.filter.id) : null;
  if (!edits.filter || !look || edits.filter.strength === 0) return { edits, filterCurve: null };

  const strength = edits.filter.strength / PERCENT;
  return {
    edits: {
      ...edits,
      adjustments: mixAdjustments(edits.adjustments, look, strength),
      toning: mixToning(edits.toning, look, strength),
    },
    filterCurve: look.curve ? scaleCurve(look.curve, strength) : null,
  };
};

const photoFilterUtils = {
  resolve,
};

export { photoFilterUtils, type ResolvedEdits };
