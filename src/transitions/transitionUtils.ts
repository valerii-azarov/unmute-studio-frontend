import { flushSync } from 'react-dom';
import { transitionConfig } from '../config/transitionConfig';
import type { Route } from '../routes/routes';
import { prefetchUtils } from '../utils/prefetchUtils';
import { designBlurUtils } from './designBlurUtils';
import { designZoomUtils } from './designZoomUtils';
import { deviceUtils } from './deviceUtils';
import { performanceUtils } from './performanceUtils';
import { viewTransitionUtils } from './viewTransitionUtils';

const init = () => {
  performanceUtils.applyDurations();
  deviceUtils.trackPointer();
};

const runDesign = (isOpening: boolean, cardId: string, apply: () => void) => {
  const style = deviceUtils.isTouchLayout() ? transitionConfig.designStyleTouch : transitionConfig.designStyleDesktop;
  const motion = style === 'blur' ? designBlurUtils : designZoomUtils;
  const transition = {
    cardId,
    duration: performanceUtils.getDuration('shared'),
    isLowEnd: performanceUtils.isLowEnd(),
    apply: () => flushSync(apply),
    prepare: () =>
      Promise.all([prefetchUtils.get(prefetchUtils.editorKey()), prefetchUtils.get(prefetchUtils.designKey(cardId))]),
  };
  (isOpening ? motion.open : motion.close)(transition).catch((error: unknown) => console.error(error));
};

const runRouteTransition = (from: Route, to: Route, apply: () => void) => {
  const isOpening = from.name === 'home' && to.name === 'design';
  const isClosing = from.name === 'design' && to.name === 'home';
  if ((isOpening || isClosing) && !deviceUtils.prefersReducedMotion()) {
    runDesign(isOpening, isOpening ? to.params.id : from.params.id, apply);
    return;
  }
  viewTransitionUtils.runPage(apply);
};

const runAuthTransition = (isSignedIn: boolean, apply: () => void) => viewTransitionUtils.runAuth(isSignedIn, apply);

const transitionUtils = {
  init,
  runRouteTransition,
  runAuthTransition,
};

export { transitionUtils };
