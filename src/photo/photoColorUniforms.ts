import { photoCurveUtils } from './photoCurveUtils';
import { HSL_COLORS } from './photoPresets';
import type { ResolvedEdits } from './photoFilterUtils';
import type { HslKey, PhotoEdits, ToningTone } from './photoTypes';

const FULL_TURN = 360;
const PERCENT = 100;
const TONING_STRENGTH = 0.35;
const LUMA = [0.2126, 0.7152, 0.0722] as const;

const HSL_CENTERS = new Float32Array(HSL_COLORS.map(({ hue }) => hue / FULL_TURN));

const getHslValues = (edits: PhotoEdits, key: HslKey) => {
  return new Float32Array(HSL_COLORS.map(({ id }) => edits.hsl[id][key] / PERCENT));
};

const hueToRgb = (hue: number) => {
  const channel = (offset: number) => {
    const position = (((hue / 60 + offset) % 6) + 6) % 6;
    return Math.min(1, Math.max(0, Math.abs(position - 3) - 1));
  };
  return [channel(0), channel(4), channel(2)];
};

const getTint = ({ hue, saturation }: ToningTone): [number, number, number] => {
  const [red, green, blue] = hueToRgb(hue);
  const level = red * LUMA[0] + green * LUMA[1] + blue * LUMA[2];
  const strength = (saturation / PERCENT) * TONING_STRENGTH;
  return [(red - level) * strength, (green - level) * strength, (blue - level) * strength];
};

const getColorUniforms = ({ edits, filterCurve }: ResolvedEdits) => ({
  lut: photoCurveUtils.buildLut(edits.curves, edits.levels, filterCurve),
  hslCenters: HSL_CENTERS,
  hslHue: getHslValues(edits, 'hue'),
  hslSaturation: getHslValues(edits, 'saturation'),
  hslLuminance: getHslValues(edits, 'luminance'),
  highlightTint: getTint(edits.toning.highlights),
  shadowTint: getTint(edits.toning.shadows),
  toningBalance: edits.toning.balance / PERCENT,
});

const photoColorUniforms = {
  getTint,
  getColorUniforms,
};

export { photoColorUniforms };
