type ZoomOptions = {
  duration: number;
  easing: string;
  isLowEnd: boolean;
  waitForScreenMs: number;
  waitForDataMs: number;
  prepare: () => Promise<unknown>;
  onMeasure: (finished: Promise<unknown>) => void;
};

type ZoomTargets = {
  findCard: () => HTMLElement | null;
  findStage: () => HTMLElement | null;
  findScreen: (name: string) => HTMLElement | null;
};

const CARD_RADIUS = 12;
const GHOST_Z_INDEX = '1000';
const SINK_SCALE = 0.94;
const FADE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const GHOST_FADE_MS = 140;
const LIFT_MS = 240;
const LIFT_SCALE = 1.03;
const POLL_MS = 30;

const waitFor = <T>(find: () => T | null, timeout: number) => {
  return new Promise<T | null>((resolve) => {
    const startedAt = performance.now();
    const check = () => {
      const found = find();
      if (found || performance.now() - startedAt >= timeout) {
        resolve(found);
        return;
      }
      window.setTimeout(check, POLL_MS);
    };
    check();
  });
};

const createGhost = (content: HTMLElement, rect: DOMRect, radius: number) => {
  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${rect.left}px`,
    top: `${rect.top}px`,
    width: `${rect.width}px`,
    height: `${rect.height}px`,
    margin: '0',
    overflow: 'hidden',
    borderRadius: `${radius}px`,
    transformOrigin: '0 0',
    willChange: 'transform',
    pointerEvents: 'none',
    zIndex: GHOST_Z_INDEX,
    contain: 'strict',
  });
  Object.assign(content.style, { width: '100%', height: '100%', margin: '0', transform: 'none' });
  ghost.append(content);
  document.body.append(ghost);
  return ghost;
};

const cloneCard = (card: HTMLElement) => {
  const clone = card.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-vt-card');
  Object.assign(clone.style, { visibility: 'visible', border: '0', borderRadius: '0', boxShadow: 'none' });
  return clone;
};

const snapshotStage = (stage: HTMLElement) => {
  const rect = stage.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const output = document.createElement('canvas');
  output.width = Math.max(1, Math.round(rect.width * ratio));
  output.height = Math.max(1, Math.round(rect.height * ratio));
  const context = output.getContext('2d');
  stage.querySelectorAll('canvas').forEach((layer) => {
    context?.drawImage(layer, 0, 0, output.width, output.height);
  });
  output.style.display = 'block';
  return output;
};

const toTransform = (base: DOMRect, target: DOMRect) => {
  const scaleX = target.width / base.width;
  const scaleY = target.height / base.height;
  return `translate(${target.left - base.left}px, ${target.top - base.top}px) scale(${scaleX}, ${scaleY})`;
};

const setScreenOrigin = (screen: HTMLElement) => {
  screen.style.transformOrigin = `50% ${window.scrollY + window.innerHeight / 2}px`;
};

const clearScreen = (screen: HTMLElement | null) => {
  if (!screen) return;
  screen.getAnimations().forEach((animation) => animation.cancel());
  screen.style.transformOrigin = '';
};

const withTimeout = (promise: Promise<unknown>, timeout: number) => {
  return Promise.race([promise.catch(() => undefined), new Promise((resolve) => window.setTimeout(resolve, timeout))]);
};

const lift = (ghost: HTMLElement, options: ZoomOptions) => {
  if (options.isLowEnd) return null;
  return ghost.animate([{ transform: 'scale(1)' }, { transform: `scale(${LIFT_SCALE})` }], {
    duration: LIFT_MS,
    easing: FADE_EASING,
    fill: 'forwards',
  });
};

const fadeOutGhost = async (ghost: HTMLElement) => {
  await ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GHOST_FADE_MS, fill: 'forwards' }).finished;
  ghost.remove();
};

const sink = (screen: HTMLElement | null, options: ZoomOptions, duration: number) => {
  if (!screen) return Promise.resolve();
  setScreenOrigin(screen);
  const frames = options.isLowEnd
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: `scale(${SINK_SCALE})` },
      ];
  return screen.animate(frames, { duration, easing: FADE_EASING, fill: 'forwards' }).finished;
};

const fadeIn = (screen: HTMLElement | null, duration: number) => {
  screen?.animate([{ opacity: 0 }, { opacity: 1 }], { duration, easing: FADE_EASING, fill: 'backwards' });
};

const surface = (screen: HTMLElement | null, options: ZoomOptions, delay = 0) => {
  if (!screen) return;
  setScreenOrigin(screen);
  const frames = options.isLowEnd
    ? [{ opacity: 0 }, { opacity: 1 }]
    : [
        { opacity: 0, transform: `scale(${SINK_SCALE})` },
        { opacity: 1, transform: 'scale(1)' },
      ];
  screen
    .animate(frames, { duration: options.duration, delay, easing: options.easing, fill: 'backwards' })
    .finished.then(() => clearScreen(screen))
    .catch(() => undefined);
};

const fly = (ghost: HTMLElement, base: DOMRect, target: DOMRect, radius: number, options: ZoomOptions) => {
  const scaleX = target.width / base.width;
  const scaleY = target.height / base.height;
  const frames: Keyframe[] = [
    { transform: toTransform(base, target), borderRadius: `${radius / scaleX}px / ${radius / scaleY}px` },
  ];
  const animation = ghost.animate(frames, { duration: options.duration, easing: options.easing, fill: 'forwards' });
  options.onMeasure(animation.finished);
  return animation.finished;
};

const open = async (apply: () => void, restoreScroll: () => void, targets: ZoomTargets, options: ZoomOptions) => {
  const card = targets.findCard();
  const home = targets.findScreen('home');
  if (!card) {
    apply();
    restoreScroll();
    return;
  }
  const base = card.getBoundingClientRect();
  const ghost = createGhost(cloneCard(card), base, CARD_RADIUS);
  card.style.visibility = 'hidden';
  const lifting = lift(ghost, options);
  await Promise.all([
    sink(home, options, options.duration * 0.4).catch(() => undefined),
    withTimeout(options.prepare(), options.waitForDataMs),
  ]);
  apply();
  restoreScroll();
  const editor = targets.findScreen('design');
  if (editor) editor.style.opacity = '0';
  const stage = await waitFor(targets.findStage, options.waitForScreenMs);
  if (editor) editor.style.opacity = '';
  surface(editor, { ...options, isLowEnd: true, duration: options.duration * 0.45 }, options.duration * 0.3);
  if (stage) await fly(ghost, base, stage.getBoundingClientRect(), 0, options).catch(() => undefined);
  lifting?.cancel();
  await fadeOutGhost(ghost);
};

const close = async (apply: () => void, restoreScroll: () => void, targets: ZoomTargets, options: ZoomOptions) => {
  const stage = targets.findStage();
  const editor = targets.findScreen('design');
  if (!stage) {
    apply();
    restoreScroll();
    return;
  }
  const base = stage.getBoundingClientRect();
  const ghost = createGhost(snapshotStage(stage), base, 0);
  await sink(editor, { ...options, isLowEnd: true }, options.duration * 0.15).catch(() => undefined);
  apply();
  const home = targets.findScreen('home');
  if (home) home.style.opacity = '0';
  const card = await waitFor(targets.findCard, options.waitForScreenMs);
  if (card) card.style.visibility = 'hidden';
  restoreScroll();
  if (home) home.style.opacity = '';
  fadeIn(home, options.duration * 0.35);
  if (!card) {
    await fadeOutGhost(ghost);
    return;
  }
  await fly(ghost, base, card.getBoundingClientRect(), CARD_RADIUS, options).catch(() => undefined);
  card.style.visibility = '';
  await fadeOutGhost(ghost);
};

const designZoomUtils = {
  open,
  close,
};

export { designZoomUtils, type ZoomOptions, type ZoomTargets };
