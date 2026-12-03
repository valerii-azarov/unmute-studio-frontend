type ZoomOptions = {
  duration: number;
  easing: string;
  closeEasing: string;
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

type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const CARD_RADIUS = 12;
const GHOST_Z_INDEX = '1000';
const GHOST_SHADOW = '0 28px 70px rgba(0, 0, 0, 0.5)';
const HOME_RECEDE_SCALE = 0.96;
const FADE_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const GHOST_FADE_MS = 100;
const CLOSE_SPEED = 0.8;
const RETARGET_MIN_SHARE = 0.45;
const RETARGET_THRESHOLD_PX = 1.5;
const FORMAT_RATIO: Record<string, number> = { post: 1350 / 1080, story: 1920 / 1080 };
const DESKTOP_MIN_WIDTH = 900;
const DESKTOP_PANEL_WIDTH = 420;
const DESKTOP_STAGE_PADDING = 40;
const DESKTOP_SIZE_LABEL = 34;
const MOBILE_HEADER_HEIGHT = 68;
const MOBILE_STAGE_TOP = 4;
const MOBILE_SIDE_PADDING = 16;
const MOBILE_MAX_HEIGHT_SHARE = 0.62;
const POLL_MS = 30;
const BLUR = 'blur(6px)';
const SHARP = 'blur(0px)';
const BLUR_HOLD_OPACITY = 0.25;
const BLUR_BACK_SCALE = 0.94;
const BLUR_FRONT_SCALE = 1.04;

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

const withTimeout = (promise: Promise<unknown>, timeout: number) => {
  return Promise.race([promise.catch(() => undefined), new Promise((resolve) => window.setTimeout(resolve, timeout))]);
};

const toBox = (rect: DOMRect): Box => ({ left: rect.left, top: rect.top, width: rect.width, height: rect.height });

const estimateStage = (ratio: number): Box => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  if (width >= DESKTOP_MIN_WIDTH) {
    const area = {
      left: DESKTOP_PANEL_WIDTH + DESKTOP_STAGE_PADDING,
      top: DESKTOP_STAGE_PADDING,
      width: width - DESKTOP_PANEL_WIDTH - DESKTOP_STAGE_PADDING * 2,
      height: height - DESKTOP_STAGE_PADDING * 2 - DESKTOP_SIZE_LABEL,
    };
    const frameWidth = Math.min(area.width, area.height / ratio);
    const frameHeight = frameWidth * ratio;
    return {
      left: area.left + (area.width - frameWidth) / 2,
      top: area.top + (area.height - frameHeight) / 2,
      width: frameWidth,
      height: frameHeight,
    };
  }
  const boxWidth = width - MOBILE_SIDE_PADDING * 2;
  const frameHeight = Math.min(boxWidth * ratio, height * MOBILE_MAX_HEIGHT_SHARE);
  const frameWidth = frameHeight / ratio;
  return {
    left: (width - frameWidth) / 2,
    top: MOBILE_HEADER_HEIGHT + MOBILE_STAGE_TOP,
    width: frameWidth,
    height: frameHeight,
  };
};

const fillLayer = (element: HTMLElement) => {
  Object.assign(element.style, {
    position: 'absolute',
    inset: '0',
    width: '100%',
    height: '100%',
    margin: '0',
    transform: 'none',
    border: '0',
    borderRadius: '0',
    boxShadow: 'none',
    visibility: 'visible',
  });
  return element;
};

const createGhost = (content: HTMLElement, box: Box, radius: number, options: ZoomOptions) => {
  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: '0',
    overflow: 'hidden',
    borderRadius: `${radius}px`,
    boxShadow: options.isLowEnd ? 'none' : GHOST_SHADOW,
    transformOrigin: '0 0',
    willChange: 'transform',
    pointerEvents: 'none',
    zIndex: GHOST_Z_INDEX,
  });
  ghost.append(fillLayer(content));
  document.body.append(ghost);
  return ghost;
};

const cloneCard = (card: HTMLElement) => {
  const clone = card.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-vt-card');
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

const crossfadeContent = (ghost: HTMLElement, content: HTMLElement, duration: number, delay: number) => {
  ghost.append(fillLayer(content));
  content.animate([{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: 'linear', fill: 'both' });
};

const targetFrame = (base: Box, target: Box, radius: number): Keyframe => {
  const scaleX = target.width / base.width;
  const scaleY = target.height / base.height;
  return {
    transform: `translate(${target.left - base.left}px, ${target.top - base.top}px) scale(${scaleX}, ${scaleY})`,
    borderRadius: `${radius / scaleX}px / ${radius / scaleY}px`,
  };
};

const startFlight = (ghost: HTMLElement, base: Box, target: Box, radius: number, duration: number, easing: string) => {
  return ghost.animate([targetFrame(base, target, radius)], { duration, easing, fill: 'forwards' });
};

const retarget = (ghost: HTMLElement, flight: Animation, base: Box, target: Box, duration: number, easing: string) => {
  flight.commitStyles();
  flight.cancel();
  return startFlight(ghost, base, target, 0, duration, easing);
};

const isSameBox = (first: Box, second: Box) => {
  return (
    Math.abs(first.left - second.left) < RETARGET_THRESHOLD_PX &&
    Math.abs(first.top - second.top) < RETARGET_THRESHOLD_PX &&
    Math.abs(first.width - second.width) < RETARGET_THRESHOLD_PX
  );
};

const setScreenOrigin = (screen: HTMLElement) => {
  screen.style.transformOrigin = `50% ${window.scrollY + window.innerHeight / 2}px`;
};

const recede = (screen: HTMLElement | null, options: ZoomOptions, duration: number) => {
  if (!screen) return Promise.resolve();
  setScreenOrigin(screen);
  const frames = options.isLowEnd
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: `scale(${HOME_RECEDE_SCALE})` },
      ];
  return screen
    .animate(frames, { duration, easing: FADE_EASING, fill: 'forwards' })
    .finished.then(() => undefined)
    .catch(() => undefined);
};

const fadeIn = (screen: HTMLElement | null, duration: number, delay = 0) => {
  screen?.animate([{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: FADE_EASING, fill: 'backwards' });
};

const fadeOut = (screen: HTMLElement | null, duration: number) => {
  if (!screen) return Promise.resolve();
  return screen
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration, easing: FADE_EASING, fill: 'forwards' })
    .finished.then(() => undefined)
    .catch(() => undefined);
};

const removeGhost = async (ghost: HTMLElement) => {
  await ghost
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: GHOST_FADE_MS, fill: 'forwards' })
    .finished.catch(() => undefined);
  ghost.remove();
};

const open = async (apply: () => void, restoreScroll: () => void, targets: ZoomTargets, options: ZoomOptions) => {
  const card = targets.findCard();
  if (!card) {
    apply();
    restoreScroll();
    return;
  }
  const startedAt = performance.now();
  const base = toBox(card.getBoundingClientRect());
  const ratio = FORMAT_RATIO[card.dataset.format ?? 'post'] ?? FORMAT_RATIO.post;
  const estimate = estimateStage(ratio);
  const ghost = createGhost(cloneCard(card), base, CARD_RADIUS, options);
  card.style.visibility = 'hidden';
  let flight = startFlight(ghost, base, estimate, 0, options.duration, options.easing);
  options.onMeasure(flight.finished);
  await Promise.all([
    recede(targets.findScreen('home'), options, options.duration * 0.55),
    withTimeout(options.prepare(), options.waitForDataMs),
  ]);
  apply();
  restoreScroll();
  const editor = targets.findScreen('design');
  if (editor) editor.style.opacity = '0';
  const stage = await waitFor(targets.findStage, options.waitForScreenMs);
  if (editor) editor.style.opacity = '';
  fadeIn(editor, options.duration * 0.4);
  if (stage) {
    const real = toBox(stage.getBoundingClientRect());
    if (!isSameBox(real, estimate)) {
      const remaining = options.duration - (performance.now() - startedAt);
      const duration = Math.max(options.duration * RETARGET_MIN_SHARE, remaining);
      flight = retarget(ghost, flight, base, real, duration, options.easing);
    }
    crossfadeContent(ghost, snapshotStage(stage), options.duration * 0.25, 0);
  }
  await flight.finished.catch(() => undefined);
  await removeGhost(ghost);
};

const close = async (apply: () => void, restoreScroll: () => void, targets: ZoomTargets, options: ZoomOptions) => {
  const stage = targets.findStage();
  if (!stage) {
    apply();
    restoreScroll();
    return;
  }
  const duration = options.duration * CLOSE_SPEED;
  const base = toBox(stage.getBoundingClientRect());
  const ghost = createGhost(snapshotStage(stage), base, 0, options);
  await fadeOut(targets.findScreen('design'), duration * 0.2);
  apply();
  const home = targets.findScreen('home');
  if (home) home.style.opacity = '0';
  const card = await waitFor(targets.findCard, options.waitForScreenMs);
  if (card) card.style.visibility = 'hidden';
  restoreScroll();
  if (home) home.style.opacity = '';
  fadeIn(home, duration * 0.45);
  if (!card) {
    await removeGhost(ghost);
    return;
  }
  crossfadeContent(ghost, cloneCard(card), duration * 0.35, duration * 0.55);
  const target = toBox(card.getBoundingClientRect());
  const flight = startFlight(ghost, base, target, CARD_RADIUS, duration, options.closeEasing);
  options.onMeasure(flight.finished);
  await flight.finished.catch(() => undefined);
  card.style.visibility = '';
  ghost.remove();
};

const blurFrames = (options: ZoomOptions, from: Keyframe, to: Keyframe) => {
  if (!options.isLowEnd) return [from, to];
  return [{ opacity: from.opacity }, { opacity: to.opacity }];
};

const animateScreen = (screen: HTMLElement | null, frames: Keyframe[], timing: KeyframeAnimationOptions) => {
  if (!screen) return Promise.resolve();
  setScreenOrigin(screen);
  return screen
    .animate(frames, { easing: FADE_EASING, ...timing })
    .finished.then(() => undefined)
    .catch(() => undefined);
};

const clearScreen = (screen: HTMLElement | null) => {
  if (!screen) return;
  screen.getAnimations().forEach((animation) => animation.cancel());
  screen.style.transformOrigin = '';
};

const openBlur = async (apply: () => void, restoreScroll: () => void, targets: ZoomTargets, options: ZoomOptions) => {
  const home = targets.findScreen('home');
  const hold = blurFrames(
    options,
    { opacity: 1, transform: 'scale(1)', filter: SHARP },
    { opacity: BLUR_HOLD_OPACITY, transform: `scale(${BLUR_BACK_SCALE})`, filter: BLUR },
  );
  await Promise.all([
    animateScreen(home, hold, { duration: options.duration * 0.5, fill: 'forwards' }),
    withTimeout(options.prepare(), options.waitForDataMs),
  ]);
  await animateScreen(home, [{ opacity: BLUR_HOLD_OPACITY }, { opacity: 0 }], {
    duration: options.duration * 0.15,
    fill: 'forwards',
    composite: 'replace',
  });
  apply();
  restoreScroll();
  const editor = targets.findScreen('design');
  if (editor) editor.style.opacity = '0';
  await waitFor(targets.findStage, options.waitForScreenMs);
  if (editor) editor.style.opacity = '';
  const enter = blurFrames(
    options,
    { opacity: 0, transform: `scale(${BLUR_FRONT_SCALE})`, filter: BLUR },
    { opacity: 1, transform: 'scale(1)', filter: SHARP },
  );
  await animateScreen(editor, enter, { duration: options.duration * 0.6, fill: 'backwards' });
  clearScreen(editor);
};

const closeBlur = async (apply: () => void, restoreScroll: () => void, targets: ZoomTargets, options: ZoomOptions) => {
  const leave = blurFrames(
    options,
    { opacity: 1, transform: 'scale(1)', filter: SHARP },
    { opacity: 0, transform: `scale(${BLUR_FRONT_SCALE})`, filter: BLUR },
  );
  await animateScreen(targets.findScreen('design'), leave, { duration: options.duration * 0.4, fill: 'forwards' });
  apply();
  const home = targets.findScreen('home');
  if (home) home.style.opacity = '0';
  await waitFor(targets.findCard, options.waitForScreenMs);
  restoreScroll();
  if (home) home.style.opacity = '';
  const enter = blurFrames(
    options,
    { opacity: 0, transform: `scale(${BLUR_BACK_SCALE})`, filter: BLUR },
    { opacity: 1, transform: 'scale(1)', filter: SHARP },
  );
  await animateScreen(home, enter, { duration: options.duration * 0.6, fill: 'backwards' });
  clearScreen(home);
};

const designZoomUtils = {
  open,
  close,
  openBlur,
  closeBlur,
};

export { designZoomUtils, type ZoomOptions, type ZoomTargets };
