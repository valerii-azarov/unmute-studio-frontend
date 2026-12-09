type Box = {
  left: number;
  top: number;
  width: number;
  height: number;
};

const SHOWN = { opacity: 1 };
const HIDDEN = { opacity: 0 };

const toBox = (element: HTMLElement): Box => {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { left, top, width, height };
};

const getFlightTransform = (from: Box, to: Box) => {
  const scaleX = to.width / from.width;
  const scaleY = to.height / from.height;
  const transform = `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${scaleX}, ${scaleY})`;
  return { transform, scaleX, scaleY };
};

const fade = (element: HTMLElement, isAppearing: boolean, timing: KeyframeAnimationOptions) => {
  return element.animate(isAppearing ? [HIDDEN, SHOWN] : [SHOWN, HIDDEN], { easing: 'linear', ...timing });
};

const ignoreResult = () => undefined;

const whenSettled = (animation: Animation) => animation.finished.then(ignoreResult, ignoreResult);

const afterAnimation = (animation: Animation, cleanup: () => void) => {
  animation.finished.then(cleanup, cleanup);
};

const cancelAnimations = (elements: Element[]) => {
  elements.forEach((element) => element.getAnimations().forEach((animation) => animation.cancel()));
};

const animationUtils = {
  toBox,
  getFlightTransform,
  fade,
  whenSettled,
  afterAnimation,
  cancelAnimations,
};

export { animationUtils, type Box };
