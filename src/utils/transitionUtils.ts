import { flushSync } from 'react-dom';
import { transitionConfig } from '../config/transitionConfig';
import type { Route } from '../routes/routes';
import { routeUtils } from '../routes/utils/routeUtils';

type TransitionKind = 'page' | 'design-open' | 'design-close' | 'auth-in' | 'auth-out';

const SHARED_NAME = 'design-canvas';
const POLL_MS = 30;

const canAnimate = () => {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
};

const applyDurations = () => {
  const root = document.documentElement.style;
  root.setProperty('--vt-page', `${transitionConfig.pageMs}ms`);
  root.setProperty('--vt-shared', `${transitionConfig.sharedMs}ms`);
  root.setProperty('--vt-auth', `${transitionConfig.authMs}ms`);
};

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

const findCardFrame = (id: string | undefined) => {
  return id ? document.querySelector<HTMLElement>(`[data-vt-card="${CSS.escape(id)}"]`) : null;
};

const findStageFrame = () => document.querySelector<HTMLElement>('[data-vt-stage]');

const findScreen = (isSignedIn: boolean) => {
  const selector = isSignedIn ? '[data-screen]:not([data-screen="login"])' : '[data-screen="login"]';
  return document.querySelector<HTMLElement>(selector);
};

const setSharedName = (element: HTMLElement | null) => {
  if (element) element.style.viewTransitionName = SHARED_NAME;
  return element;
};

let lastPointer: { x: number; y: number } | null = null;

const trackPointer = () => {
  window.addEventListener(
    'pointerdown',
    (event) => {
      lastPointer = { x: event.clientX, y: event.clientY };
    },
    { capture: true, passive: true },
  );
};

const REVEAL_EASING = 'cubic-bezier(0.7, 0, 0.2, 1)';

const getAuthDuration = () => {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--vt-auth'));
  return Number.isFinite(value) && value > 0 ? value : transitionConfig.authMs;
};

const getRevealCircles = () => {
  const width = window.innerWidth;
  const height = window.innerHeight;
  const x = lastPointer?.x ?? width / 2;
  const y = lastPointer?.y ?? height / 2;
  const radius = Math.ceil(Math.hypot(Math.max(x, width - x), Math.max(y, height - y)));
  return [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`];
};

const animateReveal = (isSignedIn: boolean) => {
  const [closed, open] = getRevealCircles();
  document.documentElement.animate(
    { clipPath: isSignedIn ? [closed, open] : [open, closed] },
    {
      duration: getAuthDuration(),
      easing: REVEAL_EASING,
      fill: 'both',
      pseudoElement: isSignedIn ? '::view-transition-new(root)' : '::view-transition-old(root)',
    },
  );
};

const run = (kind: TransitionKind, update: () => Promise<HTMLElement[]>, onReady?: () => void) => {
  const root = document.documentElement;
  const temporary: HTMLElement[] = [];
  root.dataset.transition = kind;
  const transition = document.startViewTransition(async () => {
    temporary.push(...(await update()));
  });
  if (onReady) transition.ready.then(onReady).catch(() => undefined);
  transition.finished.finally(() => {
    temporary.forEach((element) => {
      element.style.viewTransitionName = '';
    });
    if (root.dataset.transition === kind) delete root.dataset.transition;
  });
};

const getRouteKind = (from: Route, to: Route): TransitionKind => {
  if (from.name === 'home' && to.name === 'design') return 'design-open';
  if (from.name === 'design' && to.name === 'home') return 'design-close';
  return 'page';
};

const runRouteTransition = (from: Route, to: Route, apply: () => void) => {
  if (!canAnimate()) {
    flushSync(apply);
    routeUtils.restoreScroll();
    return;
  }
  const kind = getRouteKind(from, to);
  const card = kind === 'design-open' ? setSharedName(findCardFrame(to.params.id)) : null;
  run(kind, async () => {
    if (card) card.style.viewTransitionName = '';
    flushSync(apply);
    if (kind === 'design-open') {
      routeUtils.restoreScroll();
      await waitFor(findStageFrame, transitionConfig.waitForScreenMs);
      return [];
    }
    if (kind === 'design-close') {
      const target = await waitFor(() => findCardFrame(from.params.id), transitionConfig.waitForScreenMs);
      routeUtils.restoreScroll();
      return target ? [setSharedName(target) as HTMLElement] : [];
    }
    routeUtils.restoreScroll();
    return [];
  });
};

const runAuthTransition = (isSignedIn: boolean, apply: () => void) => {
  if (!canAnimate()) {
    apply();
    return;
  }
  const isCircle = transitionConfig.authStyle === 'circle';
  document.documentElement.dataset.authStyle = transitionConfig.authStyle;
  run(
    isSignedIn ? 'auth-in' : 'auth-out',
    async () => {
      flushSync(apply);
      await waitFor(() => findScreen(isSignedIn), transitionConfig.waitForScreenMs);
      return [];
    },
    isCircle ? () => animateReveal(isSignedIn) : undefined,
  );
};

const transitionUtils = {
  applyDurations,
  trackPointer,
  runRouteTransition,
  runAuthTransition,
};

export { transitionUtils };
