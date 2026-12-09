const WAVE_BAR_COUNT = 23;
const MIN_BAR_HEIGHT = 0.18;
const TEXTURE_BASE = 0.55;
const TEXTURE_AMPLITUDE = 0.45;
const TEXTURE_FREQUENCY = 2.7;
const TEXTURE_PHASE = 0.6;
const DURATION_BASE_S = 0.55;
const DURATION_STEP_S = 0.07;
const DURATION_SPREAD = 9;
const DURATION_SHUFFLE = 37;

const getWaveBars = () => {
  const center = (WAVE_BAR_COUNT - 1) / 2;
  return Array.from({ length: WAVE_BAR_COUNT }, (_, index) => {
    const distance = Math.abs(index - center);
    const envelope = 1 - (distance / (center + 1)) ** 2;
    const texture = TEXTURE_BASE + TEXTURE_AMPLITUDE * Math.abs(Math.sin(index * TEXTURE_FREQUENCY + TEXTURE_PHASE));
    return {
      height: Math.max(MIN_BAR_HEIGHT, envelope * texture),
      distance,
      duration: DURATION_BASE_S + ((index * DURATION_SHUFFLE) % DURATION_SPREAD) * DURATION_STEP_S,
    };
  });
};

const loadingUtils = {
  getWaveBars,
};

export { loadingUtils };
