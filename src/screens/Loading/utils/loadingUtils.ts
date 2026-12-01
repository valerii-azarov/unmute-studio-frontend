const WAVE_BARS = 23;

const getWaveBars = () => {
  const center = (WAVE_BARS - 1) / 2;
  return Array.from({ length: WAVE_BARS }, (_, index) => {
    const distance = Math.abs(index - center);
    const envelope = 1 - (distance / (center + 1)) ** 2;
    const texture = 0.55 + 0.45 * Math.abs(Math.sin(index * 2.7 + 0.6));
    return {
      height: Math.max(0.18, envelope * texture),
      distance,
      duration: 0.55 + ((index * 37) % 9) * 0.07,
    };
  });
};

const loadingUtils = {
  getWaveBars,
};

export { loadingUtils };
