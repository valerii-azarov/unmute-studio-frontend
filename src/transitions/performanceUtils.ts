import { transitionConfig } from '../config/transitionConfig';

const LOW_END_CORES = 2;
const LOW_END_MEMORY_GB = 4;
const SLOW_DEVICE_KEY = 'unmute-studio:slow-device';
const SLOW_STRIKES_KEY = 'unmute-studio:slow-strikes';
const SLOW_RUNS_TO_MARK = 2;
const SLOW_FRAME_MS = 50;
const PAUSED_FRAME_MS = 250;
const SLOW_FRAME_SHARE = 0.34;
const MIN_MEASURED_FRAMES = 8;

type DurationName = 'page' | 'shared' | 'auth' | 'dialog';

type NavigatorWithMemory = Navigator & { deviceMemory?: number };

const DURATIONS: Record<DurationName, number> = {
  page: transitionConfig.pageMs,
  shared: transitionConfig.sharedMs,
  auth: transitionConfig.authMs,
  dialog: transitionConfig.dialogMs,
};

const readStorage = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeStorage = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    return;
  }
};

const detectLowEnd = () => {
  if (transitionConfig.lowEndMode !== 'auto') return transitionConfig.lowEndMode === 'on';

  const cores = navigator.hardwareConcurrency ?? LOW_END_CORES + 1;
  const memory = (navigator as NavigatorWithMemory).deviceMemory;
  const isWeakHardware = cores <= LOW_END_CORES || (memory !== undefined && memory <= LOW_END_MEMORY_GB);
  return readStorage(SLOW_DEVICE_KEY) === 'true' || isWeakHardware;
};

const isLowEnd = () => document.documentElement.dataset.lowEnd === 'true';

const applyDurations = () => {
  const root = document.documentElement;
  const isLowEndDevice = detectLowEnd();
  const speed = isLowEndDevice ? transitionConfig.lowEndSpeed : 1;
  root.dataset.lowEnd = String(isLowEndDevice);
  (Object.keys(DURATIONS) as DurationName[]).forEach((name) => {
    root.style.setProperty(`--vt-${name}`, `${DURATIONS[name] * speed}ms`);
  });
};

const getDuration = (name: DurationName) => {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--vt-${name}`));
  return Number.isFinite(value) && value > 0 ? value : DURATIONS[name];
};

const recordRunResult = (isSlow: boolean) => {
  const slowRunsInRow = isSlow ? Number(readStorage(SLOW_STRIKES_KEY) ?? 0) + 1 : 0;
  writeStorage(SLOW_STRIKES_KEY, String(slowRunsInRow));
  if (slowRunsInRow < SLOW_RUNS_TO_MARK) return;

  writeStorage(SLOW_DEVICE_KEY, 'true');
  applyDurations();
};

const recordFrames = (finished: Promise<unknown>) => {
  return new Promise<number[]>((resolve) => {
    const frames: number[] = [];
    let previous = performance.now();
    let isDone = false;
    const onFrame = (now: number) => {
      frames.push(now - previous);
      previous = now;
      if (!isDone) requestAnimationFrame(onFrame);
    };
    requestAnimationFrame(onFrame);
    finished
      .catch(() => undefined)
      .then(() => {
        isDone = true;
        resolve(frames);
      });
  });
};

const wasPaused = (frames: number[]) => document.hidden || frames.some((frame) => frame > PAUSED_FRAME_MS);

const isSlowRun = (frames: number[]) => {
  const slowFrames = frames.filter((frame) => frame > SLOW_FRAME_MS);
  return slowFrames.length / frames.length > SLOW_FRAME_SHARE;
};

const measureFrames = async (finished: Promise<unknown>) => {
  if (transitionConfig.lowEndMode !== 'auto' || isLowEnd()) return;

  const frames = await recordFrames(finished);
  if (wasPaused(frames)) return;

  const measured = frames.slice(1);
  if (measured.length >= MIN_MEASURED_FRAMES) recordRunResult(isSlowRun(measured));
};

const performanceUtils = {
  applyDurations,
  getDuration,
  isLowEnd,
  measureFrames,
};

export { performanceUtils };
