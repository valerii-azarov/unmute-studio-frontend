import { flushSync } from 'react-dom';
import { transitionConfig } from '../config/transitionConfig';
import { routeUtils } from '../routes/utils/routeUtils';
import { asyncUtils } from '../utils/asyncUtils';
import { deviceUtils } from './deviceUtils';
import { easings } from './easings';
import { performanceUtils } from './performanceUtils';
import { transitionTargets } from './transitionTargets';

type ViewTransitionKind = 'page' | 'auth-in' | 'auth-out';

const canAnimate = () => {
  if (typeof document.startViewTransition !== 'function' || deviceUtils.prefersReducedMotion()) return false;
  return !(deviceUtils.isWebKitBrowser() && window.scrollY > 0);
};

const run = (kind: ViewTransitionKind, update: () => Promise<void> | void, onReady?: () => void) => {
  const root = document.documentElement;
  root.dataset.transition = kind;
  const transition = document.startViewTransition(update);
  transition.ready
    .then(() => {
      onReady?.();
      performanceUtils.measureFrames(transition.finished);
    })
    .catch(() => undefined);
  transition.finished.finally(() => {
    if (root.dataset.transition === kind) delete root.dataset.transition;
  });
};

const revealCircle = (isSignedIn: boolean) => {
  const { x, y } = deviceUtils.getLastPointer();
  const { innerWidth: width, innerHeight: height } = window;
  const radius = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
  const closed = `circle(0px at ${x}px ${y}px)`;
  const opened = `circle(${radius}px at ${x}px ${y}px)`;
  document.documentElement.animate(
    { clipPath: isSignedIn ? [closed, opened] : [opened, closed] },
    {
      duration: performanceUtils.getDuration('auth'),
      easing: easings.reveal,
      fill: 'both',
      pseudoElement: isSignedIn ? '::view-transition-new(root)' : '::view-transition-old(root)',
    },
  );
};

const runPage = (apply: () => void) => {
  const update = () => {
    flushSync(apply);
    routeUtils.restoreScroll();
  };
  if (canAnimate()) run('page', update);
  else update();
};

const runAuth = (isSignedIn: boolean, apply: () => void) => {
  if (!canAnimate()) {
    apply();
    return;
  }
  const style = transitionConfig.authStyle;
  const isCircle = style === 'circle' && !performanceUtils.isLowEnd();
  document.documentElement.dataset.authStyle = style;
  run(
    isSignedIn ? 'auth-in' : 'auth-out',
    async () => {
      flushSync(apply);
      await asyncUtils.waitFor(() => transitionTargets.findAuthScreen(isSignedIn), transitionConfig.waitForScreenMs);
    },
    isCircle ? () => revealCircle(isSignedIn) : undefined,
  );
};

const viewTransitionUtils = {
  runPage,
  runAuth,
};

export { viewTransitionUtils };
