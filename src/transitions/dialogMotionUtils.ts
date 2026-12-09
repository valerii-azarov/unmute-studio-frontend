import { layoutConfig } from '../config/layoutConfig';
import { transitionConfig } from '../config/transitionConfig';
import { animationUtils } from './animationUtils';
import { deviceUtils } from './deviceUtils';
import { easings } from './easings';
import { performanceUtils } from './performanceUtils';

const RADIUS_STEPS = 16;
const CORNERS = ['top-left', 'top-right', 'bottom-right', 'bottom-left'] as const;
const SCRIM_SHARE = 0.6;
const LAYER_FADE_SHARE = 0.35;
const LAYER_SWAP_SHARE = 0.32;
const CONTENT_DELAY_SHARE = 0.4;
const CONTENT_FADE_SHARE = 0.35;
const DETAILS_SHARE = 0.18;
const DETAILS_BLUR = 'blur(8px)';
const CONTENT_RISE = 'translateY(10px)';
const ENTRY_SCALE = 'scale(0.96)';
const REST_FRAME: Keyframe = { transform: 'none' };

type DialogParts = {
  scrim: HTMLElement;
  panel: HTMLElement;
  surface: HTMLElement;
  content: HTMLElement;
  origin: HTMLElement | null;
};

type Corners = number[];

type Motion = {
  duration: number;
  isLowEnd: boolean;
};

const isDesktop = () => window.matchMedia(layoutConfig.desktopQuery).matches;

const canMorph = (origin: HTMLElement | null): origin is HTMLElement => {
  return Boolean(origin?.isConnected) && origin?.getClientRects().length !== 0;
};

const getOriginFrame = (panel: HTMLElement, origin: HTMLElement): Keyframe => {
  const { transform } = animationUtils.getFlightTransform(animationUtils.toBox(panel), animationUtils.toBox(origin));
  return { transform };
};

const getEntryFrame = (): Keyframe => {
  return isDesktop() ? { opacity: 0, transform: ENTRY_SCALE } : { transform: 'translateY(100%)' };
};

const readCorners = (element: HTMLElement, limit: number): Corners => {
  const style = getComputedStyle(element);
  return CORNERS.map((corner) => Math.min(parseFloat(style.getPropertyValue(`border-${corner}-radius`)) || 0, limit));
};

const lerp = (from: number, to: number, progress: number) => from + (to - from) * progress;

const getRadiusFrames = (panel: HTMLElement, surface: HTMLElement, origin: HTMLElement, isOpening: boolean) => {
  const from = origin.getBoundingClientRect();
  const to = panel.getBoundingClientRect();
  const scaleX = to.width / from.width;
  const scaleY = to.height / from.height;
  const originCorners = readCorners(origin, Math.min(from.width, from.height) / 2);
  const surfaceCorners = readCorners(surface, Math.min(to.width, to.height) / 2);
  const frames: Keyframe[] = [];
  for (let step = 0; step <= RADIUS_STEPS; step += 1) {
    const progress = step / RADIUS_STEPS;
    const layerScaleX = lerp(1, scaleX, progress);
    const layerScaleY = lerp(1, scaleY, progress);
    const radii = originCorners.map((originRadius, index) => {
      const surfaceRadius = surfaceCorners[index];
      const radiusX = lerp(originRadius, (surfaceRadius * layerScaleX) / scaleX, progress) / layerScaleX;
      const radiusY = lerp(originRadius, (surfaceRadius * layerScaleY) / scaleY, progress) / layerScaleY;
      return [radiusX, radiusY];
    });
    const horizontal = radii.map(([radiusX]) => `${radiusX}px`).join(' ');
    const vertical = radii.map(([, radiusY]) => `${radiusY}px`).join(' ');
    frames.push({ offset: isOpening ? progress : 1 - progress, borderRadius: `${horizontal} / ${vertical}` });
  }
  return isOpening ? frames : frames.reverse();
};

const wrapDetails = (layer: HTMLElement, origin: HTMLElement) => {
  const details = document.createElement('div');
  const { display, flexDirection, alignItems, justifyContent, gap } = getComputedStyle(origin);
  Object.assign(details.style, {
    position: 'absolute',
    inset: '0',
    display,
    flexDirection,
    alignItems,
    justifyContent,
    gap,
  });
  details.append(...Array.from(layer.childNodes));
  layer.append(details);
  return details;
};

const blurDetails = (details: HTMLElement, isAppearing: boolean, timing: KeyframeAnimationOptions) => {
  const sharp = { opacity: 1, filter: 'blur(0px)' };
  const blurred = { opacity: 0, filter: DETAILS_BLUR };
  return details.animate(isAppearing ? [blurred, sharp] : [sharp, blurred], { easing: 'ease-out', ...timing });
};

const riseContent = (content: HTMLElement, isAppearing: boolean, timing: KeyframeAnimationOptions) => {
  const shown = { opacity: 1, transform: 'none' };
  const hidden = { opacity: 0, transform: CONTENT_RISE };
  return content.animate(isAppearing ? [hidden, shown] : [shown, hidden], { easing: easings.smooth, ...timing });
};

const createOriginLayer = (panel: HTMLElement, origin: HTMLElement) => {
  const from = origin.getBoundingClientRect();
  const to = panel.getBoundingClientRect();
  const layer = origin.cloneNode(true) as HTMLElement;
  layer.setAttribute('aria-hidden', 'true');
  layer.dataset.dialogLayer = '';
  Object.assign(layer.style, {
    position: 'absolute',
    left: '0',
    top: '0',
    zIndex: '1',
    width: `${from.width}px`,
    height: `${from.height}px`,
    margin: '0',
    overflow: 'hidden',
    border: '0',
    transform: `scale(${to.width / from.width}, ${to.height / from.height})`,
    transformOrigin: '0 0',
    pointerEvents: 'none',
    visibility: 'visible',
  });
  panel.append(layer);
  return { layer, details: wrapDetails(layer, origin) };
};

const fly = (panel: HTMLElement, frames: Keyframe[], timing: KeyframeAnimationOptions) => {
  panel.style.transformOrigin = '0 0';
  panel.style.willChange = 'transform';
  const flight = panel.animate(frames, timing);
  animationUtils.afterAnimation(flight, () => {
    panel.style.willChange = '';
  });
  return flight;
};

const slideIn = (panel: HTMLElement, isOpening: boolean, timing: KeyframeAnimationOptions) => {
  panel.style.transformOrigin = 'center bottom';
  const frames = [getEntryFrame(), { opacity: 1, transform: 'none' }];
  return panel.animate(isOpening ? frames : frames.reverse(), timing);
};

const preventScroll = (event: Event) => event.preventDefault();

const lockPageScroll = ({ scrim }: DialogParts) => {
  scrim.addEventListener('wheel', preventScroll, { passive: false });
  scrim.addEventListener('touchmove', preventScroll, { passive: false });
  return () => {
    scrim.removeEventListener('wheel', preventScroll);
    scrim.removeEventListener('touchmove', preventScroll);
  };
};

const openMorph = ({ panel, surface, content }: DialogParts, origin: HTMLElement, { duration, isLowEnd }: Motion) => {
  const { layer, details } = createOriginLayer(panel, origin);
  const flightTiming = { duration, easing: easings.spring(isLowEnd) };
  layer.animate(getRadiusFrames(panel, surface, origin, true), { ...flightTiming, fill: 'forwards' });
  const flight = fly(panel, [getOriginFrame(panel, origin), REST_FRAME], flightTiming);
  origin.style.visibility = 'hidden';

  animationUtils.fade(surface, true, { duration: duration * LAYER_FADE_SHARE });
  blurDetails(details, false, { duration: duration * DETAILS_SHARE, fill: 'forwards' });
  riseContent(content, true, {
    duration: duration * CONTENT_FADE_SHARE,
    delay: duration * CONTENT_DELAY_SHARE,
    fill: 'backwards',
  });
  const layerFade = animationUtils.fade(layer, false, { duration: duration * LAYER_FADE_SHARE, fill: 'forwards' });
  animationUtils.afterAnimation(layerFade, () => layer.remove());
  performanceUtils.measureFrames(flight.finished);
};

const openFallback = ({ panel }: DialogParts, { duration, isLowEnd }: Motion) => {
  if (deviceUtils.prefersReducedMotion()) animationUtils.fade(panel, true, { duration: duration * SCRIM_SHARE });
  else slideIn(panel, true, { duration, easing: easings.settle(isLowEnd) });
};

const open = (parts: DialogParts) => {
  const motion = { duration: performanceUtils.getDuration('dialog'), isLowEnd: performanceUtils.isLowEnd() };
  const { origin } = parts;
  animationUtils.fade(parts.scrim, true, { duration: motion.duration * SCRIM_SHARE });

  if (!deviceUtils.prefersReducedMotion() && canMorph(origin)) openMorph(parts, origin, motion);
  else openFallback(parts, motion);
};

const closeMorph = async (
  { panel, surface, content }: DialogParts,
  origin: HTMLElement,
  { duration, isLowEnd }: Motion,
) => {
  const target = getOriginFrame(panel, origin);
  const { layer, details } = createOriginLayer(panel, origin);
  const flightTiming: KeyframeAnimationOptions = { duration, easing: easings.settle(isLowEnd), fill: 'forwards' };
  layer.animate(getRadiusFrames(panel, surface, origin, false), flightTiming);

  const crossfade: KeyframeAnimationOptions = {
    duration: duration * LAYER_FADE_SHARE,
    delay: duration * LAYER_SWAP_SHARE,
    fill: 'both',
  };
  riseContent(content, false, { duration: duration * CONTENT_FADE_SHARE, fill: 'forwards' });
  animationUtils.fade(surface, false, crossfade);
  animationUtils.fade(layer, true, crossfade);
  blurDetails(details, true, {
    duration: duration * DETAILS_SHARE,
    delay: duration * (1 - DETAILS_SHARE),
    fill: 'both',
  });

  await fly(panel, [REST_FRAME, target], flightTiming).finished;
  origin.style.visibility = '';
};

const closeFallback = async ({ panel }: DialogParts, { duration, isLowEnd }: Motion) => {
  if (deviceUtils.prefersReducedMotion()) {
    await animationUtils.fade(panel, false, { duration: duration * SCRIM_SHARE, fill: 'forwards' }).finished;
    return;
  }

  await slideIn(panel, false, { duration, easing: easings.settle(isLowEnd), fill: 'forwards' }).finished;
};

const close = async (parts: DialogParts) => {
  const motion = {
    duration: performanceUtils.getDuration('dialog') * transitionConfig.closeSpeed,
    isLowEnd: performanceUtils.isLowEnd(),
  };
  const { origin } = parts;
  animationUtils.fade(parts.scrim, false, { duration: motion.duration * SCRIM_SHARE, fill: 'forwards' });

  if (!deviceUtils.prefersReducedMotion() && canMorph(origin)) await closeMorph(parts, origin, motion);
  else await closeFallback(parts, motion);
};

const stop = ({ scrim, panel, surface, content, origin }: DialogParts) => {
  animationUtils.cancelAnimations([scrim, panel, surface, content]);
  panel.querySelectorAll('[data-dialog-layer]').forEach((layer) => layer.remove());
  panel.style.willChange = '';
  if (origin) origin.style.visibility = '';
};

const dialogMotionUtils = {
  open,
  close,
  stop,
  lockPageScroll,
};

export { dialogMotionUtils };
