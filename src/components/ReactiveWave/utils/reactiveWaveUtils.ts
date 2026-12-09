import { brandDrawUtils } from '../../../utils/brandDrawUtils';

const PATTERN = brandDrawUtils.SOUND_WAVE_PATTERN;
const IDLE_SPEED = 0.0016;
const IDLE_PHASE_STEP = 0.55;
const IDLE_DEPTH = 0.3;
const REST_SHARE = 0.55;
const REACH_PX = 90;
const MIN_LEVEL = 0.06;
const PRESSURE_EASE = 0.12;

type LevelInput = {
  index: number;
  timeMs: number;
  distancePx: number;
  pressure: number;
};

const getRestLevel = (index: number) => PATTERN[index % PATTERN.length];

const getGlow = (distancePx: number, pressure: number) => {
  return Math.exp(-(distancePx * distancePx) / (2 * REACH_PX * REACH_PX)) * pressure;
};

const getLevel = ({ index, timeMs, distancePx, pressure }: LevelInput) => {
  const idle = 1 - IDLE_DEPTH + IDLE_DEPTH * Math.sin(timeMs * IDLE_SPEED + index * IDLE_PHASE_STEP);
  const level = getRestLevel(index) * idle * REST_SHARE + getGlow(distancePx, pressure);
  return Math.min(1, Math.max(MIN_LEVEL, level));
};

const easePressure = (current: number, target: number) => current + (target - current) * PRESSURE_EASE;

const reactiveWaveUtils = {
  getRestLevel,
  getGlow,
  getLevel,
  easePressure,
};

export { reactiveWaveUtils };
