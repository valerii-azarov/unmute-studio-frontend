import { easings } from './easings';

const setOrigin = (screen: HTMLElement) => {
  screen.style.transformOrigin = `50% ${window.scrollY + window.innerHeight / 2}px`;
};

const animate = (screen: HTMLElement | null, frames: Keyframe[], timing: KeyframeAnimationOptions) => {
  if (!screen) return Promise.resolve();
  if (frames.some((frame) => frame.transform)) setOrigin(screen);
  return screen
    .animate(frames, { easing: easings.smooth, ...timing })
    .finished.then(() => undefined)
    .catch(() => undefined);
};

const fadeIn = (screen: HTMLElement | null, duration: number) => {
  return animate(screen, [{ opacity: 0 }, { opacity: 1 }], { duration, fill: 'backwards' });
};

const fadeOut = (screen: HTMLElement | null, duration: number) => {
  return animate(screen, [{ opacity: 1 }, { opacity: 0 }], { duration, fill: 'forwards' });
};

const hide = (screen: HTMLElement | null) => {
  if (screen) screen.style.opacity = '0';
};

const show = (screen: HTMLElement | null) => {
  if (screen) screen.style.opacity = '';
};

const reset = (screen: HTMLElement | null) => {
  if (!screen) return;
  screen.getAnimations().forEach((animation) => animation.cancel());
  screen.style.transformOrigin = '';
};

const screenMotionUtils = {
  animate,
  fadeIn,
  fadeOut,
  hide,
  show,
  reset,
};

export { screenMotionUtils };
