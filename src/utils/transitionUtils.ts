import { flushSync } from 'react-dom';
import { transitionConfig } from '../config/transitionConfig';
import type { Route } from '../routes/routes';
import { routeUtils } from '../routes/utils/routeUtils';

type TransitionKind = 'page' | 'design-open' | 'design-close' | 'auth-in' | 'auth-out';

const SHARED_NAME = 'design-canvas';
const SHARED_GROUP = '::view-transition-group(design-canvas)';
const SHARED_PAIR = '::view-transition-image-pair(design-canvas)';
const CARD_RADIUS = 12;
const LOW_END_CORES = 2;
const LOW_END_MEMORY_GB = 4;
const SLOW_DEVICE_KEY = 'unmute-studio:slow-device';
const SLOW_FRAME_MS = 34;
const SLOW_FRAME_SHARE = 0.34;
const MIN_MEASURED_FRAMES = 8;
const SPRING_EASING =
  'linear(0, 0.0244, 0.0862, 0.1711, 0.2681, 0.369, 0.468, 0.5611, 0.6458, 0.7208, 0.7857, 0.8405, 0.8858, 0.9225, 0.9514, 0.9738, 0.9904, 1.0024, 1.0107, 1.0158, 1.0187, 1.0198, 1.0197, 1.0187, 1.0172, 1.0153, 1.0133, 1.0113, 1.0094, 1.0076, 1.0061, 1.0047, 1.0036, 1.0026, 1.0018, 1.0012, 1.0007, 1.0003, 1, 0.9998, 1)';
const SMOOTH_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const POLL_MS = 30;

const canAnimate = () => {
  return (
    typeof document !== 'undefined' &&
    typeof document.startViewTransition === 'function' &&
    !window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
};

const isMarkedSlow = () => {
  try {
    return localStorage.getItem(SLOW_DEVICE_KEY) === 'true';
  } catch {
    return false;
  }
};

const isLowEndDevice = () => {
  if (transitionConfig.lowEndMode !== 'auto') return transitionConfig.lowEndMode === 'on';
  const cores = navigator.hardwareConcurrency ?? LOW_END_CORES + 1;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return isMarkedSlow() || cores <= LOW_END_CORES || (memory !== undefined && memory <= LOW_END_MEMORY_GB);
};

const markSlowDevice = () => {
  try {
    localStorage.setItem(SLOW_DEVICE_KEY, 'true');
  } catch {
    return;
  }
  applyDurations();
};

const measureFrames = (finished: Promise<unknown>) => {
  if (transitionConfig.lowEndMode !== 'auto' || document.documentElement.dataset.lowEnd === 'true') return;
  const intervals: number[] = [];
  let last = performance.now();
  let isRunning = true;
  const tick = (now: number) => {
    intervals.push(now - last);
    last = now;
    if (isRunning) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  finished.finally(() => {
    isRunning = false;
    const measured = intervals.slice(1);
    if (measured.length < MIN_MEASURED_FRAMES || document.visibilityState !== 'visible') return;
    const slowShare = measured.filter((interval) => interval > SLOW_FRAME_MS).length / measured.length;
    if (slowShare > SLOW_FRAME_SHARE) markSlowDevice();
  });
};

const applyDurations = () => {
  const root = document.documentElement;
  const isLowEnd = isLowEndDevice();
  const speed = isLowEnd ? transitionConfig.lowEndSpeed : 1;
  root.dataset.lowEnd = String(isLowEnd);
  root.style.setProperty('--vt-page', `${transitionConfig.pageMs * speed}ms`);
  root.style.setProperty('--vt-shared', `${transitionConfig.sharedMs * speed}ms`);
  root.style.setProperty('--vt-auth', `${transitionConfig.authMs * speed}ms`);
};

const readDuration = (name: string, fallback: number) => {
  const value = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name));
  return Number.isFinite(value) && value > 0 ? value : fallback;
};

const canUseSpring = () => typeof CSS !== 'undefined' && CSS.supports('animation-timing-function', 'linear(0, 1)');

const animateSharedZoom = (kind: TransitionKind, from: DOMRect, to: DOMRect) => {
  const root = document.documentElement;
  const isLowEnd = root.dataset.lowEnd === 'true';
  const duration = readDuration('--vt-shared', transitionConfig.sharedMs);
  const easing = !isLowEnd && canUseSpring() ? SPRING_EASING : SMOOTH_EASING;
  const scaleX = from.width / to.width;
  const scaleY = from.height / to.height;
  root
    .getAnimations({ subtree: true })
    .filter((animation) => (animation.effect as KeyframeEffect | null)?.pseudoElement === SHARED_GROUP)
    .forEach((animation) => animation.cancel());
  root.animate(
    {
      transform: [
        `translate(${from.left}px, ${from.top}px) scale(${scaleX}, ${scaleY})`,
        `translate(${to.left}px, ${to.top}px)`,
      ],
    },
    { duration, easing, fill: 'both', pseudoElement: SHARED_GROUP },
  );
  if (isLowEnd) return;
  const radius = kind === 'design-open' ? [`${CARD_RADIUS / scaleX}px`, '0px'] : ['0px', `${CARD_RADIUS}px`];
  root.animate({ borderRadius: radius }, { duration, easing: SMOOTH_EASING, fill: 'both', pseudoElement: SHARED_PAIR });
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
      duration: readDuration('--vt-auth', transitionConfig.authMs),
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
  transition.ready.then(() => measureFrames(transition.finished)).catch(() => undefined);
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
  const fromRect =
    kind === 'design-open'
      ? card?.getBoundingClientRect()
      : kind === 'design-close'
        ? findStageFrame()?.getBoundingClientRect()
        : undefined;
  let toRect: DOMRect | undefined;
  run(
    kind,
    async () => {
      if (card) card.style.viewTransitionName = '';
      flushSync(apply);
      if (kind === 'design-open') {
        routeUtils.restoreScroll();
        toRect = (await waitFor(findStageFrame, transitionConfig.waitForScreenMs))?.getBoundingClientRect();
        return [];
      }
      if (kind === 'design-close') {
        const target = await waitFor(() => findCardFrame(from.params.id), transitionConfig.waitForScreenMs);
        routeUtils.restoreScroll();
        toRect = target?.getBoundingClientRect();
        return target ? [setSharedName(target) as HTMLElement] : [];
      }
      routeUtils.restoreScroll();
      return [];
    },
    () => {
      if (fromRect && toRect && fromRect.width > 0 && toRect.width > 0) animateSharedZoom(kind, fromRect, toRect);
    },
  );
};

const runAuthTransition = (isSignedIn: boolean, apply: () => void) => {
  if (!canAnimate()) {
    apply();
    return;
  }
  const isCircle = transitionConfig.authStyle === 'circle' && document.documentElement.dataset.lowEnd !== 'true';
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
