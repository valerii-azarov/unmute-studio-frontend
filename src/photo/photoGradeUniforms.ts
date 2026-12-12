import { photoColorUniforms } from './photoColorUniforms';
import { photoLutStore } from './photoLutStore';
import { GRADE_RANGES, MAX_SELECTIVE_COLORS } from './photoPresets';
import type { PhotoEdits } from './photoTypes';

const FULL_TURN = 360;
const PERCENT = 100;
const STRIDE = 4;
const GRADE_BOOST = 1.7;

const getGrading = ({ grading }: PhotoEdits) => {
  const tints = new Float32Array(GRADE_RANGES.length * 3);
  GRADE_RANGES.forEach((range, index) => {
    const { hue, amount } = grading[range];
    const tint = photoColorUniforms.getTint({ hue, saturation: amount }).map((value) => value * GRADE_BOOST);
    tints.set(tint, index * 3);
  });
  return {
    tints,
    luminance: GRADE_RANGES.map((range) => grading[range].luminance / PERCENT),
    blending: grading.blending / PERCENT,
    balance: grading.balance / PERCENT,
  };
};

const getSelective = ({ selectiveColors }: PhotoEdits) => {
  const targets = new Float32Array(MAX_SELECTIVE_COLORS * STRIDE);
  const amounts = new Float32Array(MAX_SELECTIVE_COLORS * STRIDE);
  const visible = selectiveColors.slice(0, MAX_SELECTIVE_COLORS);
  visible.forEach((color, index) => {
    targets.set([color.hue / FULL_TURN, color.range / FULL_TURN, 0, 0], index * STRIDE);
    amounts.set(
      [color.hueShift, color.saturation, color.luminance, 0].map((value) => value / PERCENT),
      index * STRIDE,
    );
  });
  return { count: visible.length, targets, amounts };
};

const getLut = ({ lut }: PhotoEdits) => {
  const table = lut ? photoLutStore.get(lut.id) : null;
  return { table, strength: table && lut ? lut.strength / PERCENT : 0 };
};

const getGradeUniforms = (edits: PhotoEdits) => ({
  grading: getGrading(edits),
  selective: getSelective(edits),
  skin: [edits.skin.hue, edits.skin.saturation, edits.skin.uniformity].map((value) => value / PERCENT),
  lut: getLut(edits),
});

const photoGradeUniforms = {
  getGradeUniforms,
};

export { photoGradeUniforms };
