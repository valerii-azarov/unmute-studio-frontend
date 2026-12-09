import { layoutConfig } from '../config/layoutConfig';
import { transitionConfig } from '../config/transitionConfig';
import { routeUtils } from '../routes/utils/routeUtils';
import { asyncUtils } from '../utils/asyncUtils';
import { easings } from './easings';
import { performanceUtils } from './performanceUtils';
import { screenMotionUtils } from './screenMotionUtils';
import { transitionTargets } from './transitionTargets';
import type { DesignTransition } from './types';

type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const CARD_RADIUS = 12;
const GHOST_SHADOW = '0 28px 70px rgba(0, 0, 0, 0.5)';
const GHOST_FADE_MS = 100;
const HOME_RECEDE_SCALE = 0.96;
const CLOSE_SPEED = 0.8;
const RETARGET_MIN_SHARE = 0.45;
const RETARGET_THRESHOLD_PX = 1.5;
const FORMAT_RATIO: Record<string, number> = { post: 1350 / 1080, story: 1920 / 1080 };
const OPEN_SHARES = { homeRecede: 0.55, editorFadeIn: 0.4, snapshotFadeIn: 0.25 };
const CLOSE_SHARES = { editorFadeOut: 0.2, homeFadeIn: 0.45, cardFadeIn: 0.35, cardFadeDelay: 0.55 };
const DESKTOP_LAYOUT = { panel: 420, padding: 40, sizeLabel: 34 };
const MOBILE_LAYOUT = { header: 68, stageTop: 4, side: 16, maxHeightShare: 0.62 };
const MAX_SNAPSHOT_PIXEL_RATIO = 2;
const GHOST_Z_INDEX = '1000';

const toBox = (element: HTMLElement): Box => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

const fitBox = (area: Box, ratio: number): Box => {
  const width = Math.min(area.width, area.height / ratio);
  const height = width * ratio;
  return { left: area.left + (area.width - width) / 2, top: area.top + (area.height - height) / 2, width, height };
};

const estimateStage = (ratio: number): Box => {
  const { innerWidth: width, innerHeight: height } = window;
  if (width >= layoutConfig.desktopMinWidth) {
    const { panel, padding, sizeLabel } = DESKTOP_LAYOUT;
    const area = {
      left: panel + padding,
      top: padding,
      width: width - panel - padding * 2,
      height: height - padding * 2 - sizeLabel,
    };
    return fitBox(area, ratio);
  }
  const { header, stageTop, side, maxHeightShare } = MOBILE_LAYOUT;
  const frameHeight = Math.min((width - side * 2) * ratio, height * maxHeightShare);
  const frameWidth = frameHeight / ratio;
  return { left: (width - frameWidth) / 2, top: header + stageTop, width: frameWidth, height: frameHeight };
};

const getFormatRatio = (card: HTMLElement) => FORMAT_RATIO[card.dataset.format ?? ''] ?? FORMAT_RATIO.post;

const isSameBox = (first: Box, second: Box) => {
  return (['left', 'top', 'width'] as const).every((key) => Math.abs(first[key] - second[key]) < RETARGET_THRESHOLD_PX);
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

const cloneCard = (card: HTMLElement) => {
  const clone = card.cloneNode(true) as HTMLElement;
  clone.removeAttribute('data-vt-card');
  return clone;
};

const snapshotStage = (stage: HTMLElement) => {
  const { width, height } = stage.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_SNAPSHOT_PIXEL_RATIO);
  const output = document.createElement('canvas');
  output.width = Math.max(1, Math.round(width * ratio));
  output.height = Math.max(1, Math.round(height * ratio));
  const context = output.getContext('2d');
  stage.querySelectorAll('canvas').forEach((layer) => context?.drawImage(layer, 0, 0, output.width, output.height));
  output.style.display = 'block';
  return output;
};

const createGhost = (content: HTMLElement, box: Box, radius: number, isLowEnd: boolean) => {
  const ghost = document.createElement('div');
  ghost.setAttribute('aria-hidden', 'true');
  Object.assign(ghost.style, {
    position: 'fixed',
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    overflow: 'hidden',
    borderRadius: `${radius}px`,
    boxShadow: isLowEnd ? 'none' : GHOST_SHADOW,
    transformOrigin: '0 0',
    willChange: 'transform',
    pointerEvents: 'none',
    zIndex: GHOST_Z_INDEX,
  });
  ghost.append(fillLayer(content));
  document.body.append(ghost);
  return ghost;
};

const showInGhost = (ghost: HTMLElement, content: HTMLElement, duration: number, delay = 0) => {
  ghost.append(fillLayer(content));
  content.animate([{ opacity: 0 }, { opacity: 1 }], { duration, delay, easing: 'linear', fill: 'both' });
};

const fly = (ghost: HTMLElement, base: Box, target: Box, radius: number, duration: number, easing: string) => {
  const scaleX = target.width / base.width;
  const scaleY = target.height / base.height;
  const frame = {
    transform: `translate(${target.left - base.left}px, ${target.top - base.top}px) scale(${scaleX}, ${scaleY})`,
    borderRadius: `${radius / scaleX}px / ${radius / scaleY}px`,
  };
  return ghost.animate([frame], { duration, easing, fill: 'forwards' });
};

const redirect = (flight: Animation, next: () => Animation) => {
  flight.commitStyles();
  flight.cancel();
  return next();
};

const removeGhost = async (ghost: HTMLElement) => {
  await ghost
    .animate([{ opacity: 1 }, { opacity: 0 }], { duration: GHOST_FADE_MS, fill: 'forwards' })
    .finished.catch(() => undefined);
  ghost.remove();
};

const recede = (screen: HTMLElement | null, isLowEnd: boolean, duration: number) => {
  const frames = isLowEnd
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [
        { opacity: 1, transform: 'scale(1)' },
        { opacity: 0, transform: `scale(${HOME_RECEDE_SCALE})` },
      ];
  return screenMotionUtils.animate(screen, frames, { duration, fill: 'forwards' });
};

const switchScreen = (apply: () => void) => {
  apply();
  routeUtils.restoreScroll();
};

const showEditor = async (duration: number) => {
  const editor = transitionTargets.findScreen('design');
  screenMotionUtils.hide(editor);
  const stage = await asyncUtils.waitFor(transitionTargets.findStage, transitionConfig.waitForScreenMs);
  screenMotionUtils.show(editor);
  screenMotionUtils.fadeIn(editor, duration * OPEN_SHARES.editorFadeIn);
  return stage;
};

const showHome = async (cardId: string, duration: number) => {
  const home = transitionTargets.findScreen('home');
  screenMotionUtils.hide(home);
  const card = await asyncUtils.waitFor(() => transitionTargets.findCard(cardId), transitionConfig.waitForScreenMs);
  if (card) card.style.visibility = 'hidden';
  routeUtils.restoreScroll();
  screenMotionUtils.show(home);
  screenMotionUtils.fadeIn(home, duration * CLOSE_SHARES.homeFadeIn);
  return card;
};

const open = async ({ cardId, duration, isLowEnd, apply, prepare }: DesignTransition) => {
  const card = transitionTargets.findCard(cardId);
  if (!card) {
    switchScreen(apply);
    return;
  }
  const startedAt = performance.now();
  const easing = easings.spring(isLowEnd);
  const base = toBox(card);
  const estimate = estimateStage(getFormatRatio(card));
  const ghost = createGhost(cloneCard(card), base, CARD_RADIUS, isLowEnd);
  card.style.visibility = 'hidden';
  let flight = fly(ghost, base, estimate, 0, duration, easing);
  performanceUtils.measureFrames(flight.finished);

  await Promise.all([
    recede(transitionTargets.findScreen('home'), isLowEnd, duration * OPEN_SHARES.homeRecede),
    asyncUtils.settleWithin(prepare(), transitionConfig.waitForDataMs),
  ]);
  switchScreen(apply);
  const stage = await showEditor(duration);

  if (stage) {
    const real = toBox(stage);
    if (!isSameBox(real, estimate)) {
      const remaining = Math.max(duration * RETARGET_MIN_SHARE, duration - (performance.now() - startedAt));
      flight = redirect(flight, () => fly(ghost, base, real, 0, remaining, easing));
    }
    showInGhost(ghost, snapshotStage(stage), duration * OPEN_SHARES.snapshotFadeIn);
  }
  await flight.finished.catch(() => undefined);
  await removeGhost(ghost);
};

const close = async ({ cardId, duration: openDuration, isLowEnd, apply }: DesignTransition) => {
  const stage = transitionTargets.findStage();
  if (!stage) {
    switchScreen(apply);
    return;
  }
  const duration = openDuration * CLOSE_SPEED;
  const base = toBox(stage);
  const ghost = createGhost(snapshotStage(stage), base, 0, isLowEnd);
  await screenMotionUtils.fadeOut(transitionTargets.findScreen('design'), duration * CLOSE_SHARES.editorFadeOut);
  apply();
  const card = await showHome(cardId, duration);
  if (!card) {
    await removeGhost(ghost);
    return;
  }

  showInGhost(ghost, cloneCard(card), duration * CLOSE_SHARES.cardFadeIn, duration * CLOSE_SHARES.cardFadeDelay);
  const flight = fly(ghost, base, toBox(card), CARD_RADIUS, duration, easings.settle(isLowEnd));
  performanceUtils.measureFrames(flight.finished);
  await flight.finished.catch(() => undefined);
  card.style.visibility = '';
  ghost.remove();
};

const designZoomUtils = {
  open,
  close,
};

export { designZoomUtils };
