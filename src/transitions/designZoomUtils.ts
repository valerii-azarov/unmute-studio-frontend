import { layoutConfig } from '../config/layoutConfig';
import { transitionConfig } from '../config/transitionConfig';
import { FORMAT_RATIOS } from '../content/formats';
import { isFormat } from '../content/ids';
import { routeUtils } from '../routes/utils/routeUtils';
import { asyncUtils } from '../utils/asyncUtils';
import { animationUtils, type Box } from './animationUtils';
import { easings } from './easings';
import { performanceUtils } from './performanceUtils';
import { screenMotionUtils } from './screenMotionUtils';
import { transitionTargets } from './transitionTargets';
import type { DesignTransition } from './types';

const CARD_RADIUS = 12;
const GHOST_SHADOW = '0 28px 70px rgba(0, 0, 0, 0.5)';
const GHOST_FADE_MS = 100;
const HOME_RECEDE_SCALE = 0.96;
const RETARGET_MIN_SHARE = 0.45;
const RETARGET_THRESHOLD_PX = 1.5;
const OPEN_SHARES = { homeRecede: 0.55, editorFadeIn: 0.4, snapshotFadeIn: 0.25 };
const CLOSE_SHARES = { editorFadeOut: 0.2, homeFadeIn: 0.45, cardFadeIn: 0.35, cardFadeDelay: 0.55 };
const DESKTOP_LAYOUT = { panel: 420, padding: 40, pageStrip: 80 };
const MOBILE_LAYOUT = { header: 68, stageTop: 4, side: 16, maxHeightShare: 0.62 };
const MAX_SNAPSHOT_PIXEL_RATIO = 2;
const GHOST_Z_INDEX = '1000';

const fitBox = (area: Box, ratio: number): Box => {
  const width = Math.min(area.width, area.height / ratio);
  const height = width * ratio;
  return { left: area.left + (area.width - width) / 2, top: area.top + (area.height - height) / 2, width, height };
};

const estimateStage = (ratio: number): Box => {
  const { innerWidth: width, innerHeight: height } = window;
  if (width >= layoutConfig.desktopMinWidth) {
    const { panel, padding, pageStrip } = DESKTOP_LAYOUT;
    const area = {
      left: panel + padding,
      top: padding,
      width: width - panel - padding * 2,
      height: height - padding * 2 - pageStrip,
    };
    return fitBox(area, ratio);
  }
  const { header, stageTop, side, maxHeightShare } = MOBILE_LAYOUT;
  const frameHeight = Math.min((width - side * 2) * ratio, height * maxHeightShare);
  const frameWidth = frameHeight / ratio;
  return { left: (width - frameWidth) / 2, top: header + stageTop, width: frameWidth, height: frameHeight };
};

const getFormatRatio = (card: HTMLElement) => {
  return isFormat(card.dataset.format) ? FORMAT_RATIOS[card.dataset.format] : FORMAT_RATIOS.post;
};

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

const drawCropped = (context: CanvasRenderingContext2D, layer: HTMLCanvasElement, page: DOMRect) => {
  const rect = layer.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const ratioX = layer.width / rect.width;
  const ratioY = layer.height / rect.height;
  const sourceX = (page.left - rect.left) * ratioX;
  const sourceY = (page.top - rect.top) * ratioY;
  const { width, height } = context.canvas;
  context.drawImage(layer, sourceX, sourceY, page.width * ratioX, page.height * ratioY, 0, 0, width, height);
};

const snapshotStage = (stage: HTMLElement) => {
  const page = stage.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, MAX_SNAPSHOT_PIXEL_RATIO);
  const output = document.createElement('canvas');
  output.width = Math.max(1, Math.round(page.width * ratio));
  output.height = Math.max(1, Math.round(page.height * ratio));
  const context = output.getContext('2d');
  const viewport = stage.closest('[data-vt-viewport]') ?? stage;
  if (context) viewport.querySelectorAll('canvas').forEach((layer) => drawCropped(context, layer, page));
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
  animationUtils.fade(content, true, { duration, delay, fill: 'both' });
};

const fly = (ghost: HTMLElement, base: Box, target: Box, radius: number, duration: number, easing: string) => {
  const { transform, scaleX, scaleY } = animationUtils.getFlightTransform(base, target);
  const frame = { transform, borderRadius: `${radius / scaleX}px / ${radius / scaleY}px` };
  return ghost.animate([frame], { duration, easing, fill: 'forwards' });
};

const redirect = (flight: Animation, next: () => Animation) => {
  flight.commitStyles();
  flight.cancel();
  return next();
};

const removeGhost = async (ghost: HTMLElement) => {
  await animationUtils.whenSettled(
    ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: GHOST_FADE_MS, fill: 'forwards' }),
  );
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

type GhostFlight = {
  ghost: HTMLElement;
  base: Box;
  estimate: Box;
  startedAt: number;
  duration: number;
  easing: string;
};

const retargetIfNeeded = (flight: Animation, target: Box, plan: GhostFlight) => {
  if (isSameBox(target, plan.estimate)) return flight;

  const elapsed = performance.now() - plan.startedAt;
  const remaining = Math.max(plan.duration * RETARGET_MIN_SHARE, plan.duration - elapsed);
  return redirect(flight, () => fly(plan.ghost, plan.base, target, 0, remaining, plan.easing));
};

const open = async ({ cardId, duration, isLowEnd, apply, prepare }: DesignTransition) => {
  const card = transitionTargets.findCard(cardId);
  if (!card) return switchScreen(apply);

  const startedAt = performance.now();
  const base = animationUtils.toBox(card);
  const plan: GhostFlight = {
    ghost: createGhost(cloneCard(card), base, CARD_RADIUS, isLowEnd),
    base,
    estimate: estimateStage(getFormatRatio(card)),
    startedAt,
    duration,
    easing: easings.spring(isLowEnd),
  };
  card.style.visibility = 'hidden';
  let flight = fly(plan.ghost, base, plan.estimate, 0, duration, plan.easing);
  performanceUtils.measureFrames(flight.finished);

  await Promise.all([
    recede(transitionTargets.findScreen('home'), isLowEnd, duration * OPEN_SHARES.homeRecede),
    asyncUtils.settleWithin(prepare(), transitionConfig.waitForDataMs),
  ]);
  switchScreen(apply);
  const stage = await showEditor(duration);

  if (stage) {
    flight = retargetIfNeeded(flight, animationUtils.toBox(stage), plan);
    showInGhost(plan.ghost, snapshotStage(stage), duration * OPEN_SHARES.snapshotFadeIn);
  }
  await animationUtils.whenSettled(flight);
  await removeGhost(plan.ghost);
};

const close = async ({ cardId, duration: openDuration, isLowEnd, apply }: DesignTransition) => {
  const stage = transitionTargets.findStage();
  if (!stage) return switchScreen(apply);

  const duration = openDuration * transitionConfig.closeSpeed;
  const base = animationUtils.toBox(stage);
  const ghost = createGhost(snapshotStage(stage), base, 0, isLowEnd);
  await screenMotionUtils.fadeOut(transitionTargets.findScreen('design'), duration * CLOSE_SHARES.editorFadeOut);
  apply();
  const card = await showHome(cardId, duration);
  if (!card) {
    await removeGhost(ghost);
    return;
  }

  showInGhost(ghost, cloneCard(card), duration * CLOSE_SHARES.cardFadeIn, duration * CLOSE_SHARES.cardFadeDelay);
  const flight = fly(ghost, base, animationUtils.toBox(card), CARD_RADIUS, duration, easings.settle(isLowEnd));
  performanceUtils.measureFrames(flight.finished);
  await animationUtils.whenSettled(flight);
  card.style.visibility = '';
  ghost.remove();
};

const designZoomUtils = {
  open,
  close,
};

export { designZoomUtils };
