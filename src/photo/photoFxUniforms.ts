import { photoEffectUniforms } from './photoEffectUniforms';
import { LEAK_COLORS } from './photoPresets';
import type { PhotoFx } from './photoTypes';

const PERCENT = 100;
const DEGREES_TO_RADIANS = Math.PI / 180;
const FOCUS_CODES = { lens: 0, tiltShift: 1, all: 2 } as const;
const NO_LEAK = [0, 0, 0] as const;

const getFxUniforms = (fx: PhotoFx) => {
  const { focusArea } = fx;
  return {
    focusMode: FOCUS_CODES[fx.focusMode],
    focusArea: [
      focusArea.x + focusArea.width / 2,
      focusArea.y + focusArea.height / 2,
      focusArea.width / 2,
      focusArea.height / 2,
    ],
    blur: fx.blur / PERCENT,
    bokeh: fx.bokeh / PERCENT,
    tilt: [fx.tiltPosition / PERCENT, fx.tiltWidth / PERCENT, fx.tiltAngle * DEGREES_TO_RADIANS],
    aberration: fx.aberration / PERCENT,
    glitch: fx.glitch / PERCENT,
    glitchSeed: fx.glitchSeed,
    halftone: fx.halftone / PERCENT,
    halftoneSize: fx.halftoneSize,
    leakColor: fx.leak ? photoEffectUniforms.hexToRgb(LEAK_COLORS[fx.leak]) : NO_LEAK,
    leakStrength: fx.leak ? fx.leakStrength / PERCENT : 0,
    leakAngle: fx.leakAngle * DEGREES_TO_RADIANS,
    dust: fx.dust / PERCENT,
    scratches: fx.scratches / PERCENT,
  };
};

const photoFxUniforms = {
  getFxUniforms,
};

export { photoFxUniforms };
