import type { Format } from '../content/types';

type Frame = {
  top: number;
  bottom: number;
  side: number;
  logo: number;
  wave: number;
};

const FRAMES: Record<Format, Frame> = {
  post: { top: 72, bottom: 72, side: 80, logo: 50, wave: 48 },
  square: { top: 64, bottom: 64, side: 72, logo: 46, wave: 44 },
  story: { top: 190, bottom: 250, side: 80, logo: 56, wave: 56 },
};

const BRAND_WAVE_BARS = 14;

export { FRAMES, BRAND_WAVE_BARS, type Frame };
