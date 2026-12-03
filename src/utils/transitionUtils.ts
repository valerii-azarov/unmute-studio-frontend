import { flushSync } from 'react-dom';
import { transitionConfig } from '../config/transitionConfig';
import type { Route } from '../routes/routes';
import { routeUtils } from '../routes/utils/routeUtils';
import { designZoomUtils } from './designZoomUtils';
import { prefetchUtils } from './prefetchUtils';

type TransitionKind = 'page' | 'design-open' | 'design-close' | 'auth-in' | 'auth-out';

const LOW_END_CORES = 2;
const LOW_END_MEMORY_GB = 4;
const SLOW_DEVICE_KEY = 'unmute-studio:slow-device';
const SLOW_FRAME_MS = 50;
const PAUSED_FRAME_MS = 250;
const SLOW_STRIKE_KEY = 'unmute-studio:slow-strikes';
const SLOW_STRIKES_TO_MARK = 2;
const SLOW_FRAME_SHARE = 0.34;
const MIN_MEASURED_FRAMES = 8;
const SPRING_EASING =
  'linear(0, 0.0244, 0.0862, 0.1711, 0.2681, 0.369, 0.468, 0.5611, 0.6458, 0.7208, 0.7857, 0.8405, 0.8858, 0.9225, 0.9514, 0.9738, 0.9904, 1.0024, 1.0107, 1.0158, 1.0187, 1.0198, 1.0197, 1.0187, 1.0172, 1.0153, 1.0133, 1.0113, 1.0094, 1.0076, 1.0061, 1.0047, 1.0036, 1.0026, 1.0018, 1.0012, 1.0007, 1.0003, 1, 0.9998, 1)';
const SMOOTH_EASING = 'cubic-bezier(0.22, 1, 0.36, 1)';
const SETTLE_EASING =
  'linear(0, 0.0333, 0.1111, 0.2093, 0.3132, 0.4139, 0.5068, 0.5895, 0.6614, 0.7228, 0.7745, 0.8176, 0.8532, 0.8823, 0.9059, 0.9251, 0.9405, 0.9529, 0.9628, 0.9707, 0.9769, 0.9819, 0.9858, 0.9889, 0.9913, 0.9932, 0.9947, 0.9959, 0.9968, 0.9975, 1)';
const POLL_MS = 30;

const TOUCH_QUERY = '(hover: none) and (pointer: coarse)';
const DESKTOP_MIN_WIDTH = 900;

const isTouchLayout = () => window.matchMedia(TOUCH_QUERY).matches || window.innerWidth < DESKTOP_MIN_WIDTH;

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isWebKitBrowser = () => {
  const agent = navigator.userAgent;
  return /CriOS|FxiOS|EdgiOS/.test(agent) || (/AppleWebKit/.test(agent) && !/Chrome|Chromium|Android/.test(agent));
};

const canAnimate = () => {
  if (typeof document === 'undefined' || typeof document.startViewTransition !== 'function') return false;
  if (prefersReducedMotion()) return false;
  return !(isWebKitBrowser() && window.scrollY > 0);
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

const recordSlowTransition = (isSlow: boolean) => {
  try {
    const strikes = isSlow ? Number(localStorage.getItem(SLOW_STRIKE_KEY) ?? 0) + 1 : 0;
    localStorage.setItem(SLOW_STRIKE_KEY, String(strikes));
    if (strikes < SLOW_STRIKES_TO_MARK) return;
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
  let wasInterrupted = document.hidden;
  const tick = (now: number) => {
    const interval = now - last;
    if (interval > PAUSED_FRAME_MS || document.hidden) wasInterrupted = true;
    intervals.push(interval);
    last = now;
    if (isRunning) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
  finished.finally(() => {
    isRunning = false;
    const measured = intervals.slice(1);
    if (wasInterrupted || document.hidden || measured.length < MIN_MEASURED_FRAMES) return;
    const slowShare = measured.filter((interval) => interval > SLOW_FRAME_MS).length / measured.length;
    recordSlowTransition(slowShare > SLOW_FRAME_SHARE);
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

const runDesignZoom = (kind: 'design-open' | 'design-close', from: Route, to: Route, apply: () => void) => {
  const isLowEnd = document.documentElement.dataset.lowEnd === 'true';
  const cardId = kind === 'design-open' ? to.params.id : from.params.id;
  const options = {
    duration: readDuration('--vt-shared', transitionConfig.sharedMs),
    easing: !isLowEnd && canUseSpring() ? SPRING_EASING : SMOOTH_EASING,
    closeEasing: !isLowEnd && canUseSpring() ? SETTLE_EASING : SMOOTH_EASING,
    isLowEnd,
    waitForScreenMs: transitionConfig.waitForScreenMs,
    waitForDataMs: transitionConfig.waitForDataMs,
    prepare: () =>
      kind === 'design-open'
        ? Promise.all([
            prefetchUtils.get(prefetchUtils.editorKey()),
            prefetchUtils.get(prefetchUtils.designKey(cardId)),
          ])
        : Promise.resolve(),
    onMeasure: measureFrames,
  };
  const targets = {
    findCard: () => findCardFrame(cardId),
    findStage: findStageFrame,
    findScreen: (name: string) => document.querySelector<HTMLElement>(`[data-screen="${name}"]`),
  };
  const style = isTouchLayout() ? transitionConfig.designStyleTouch : transitionConfig.designStyleDesktop;
  const isBlur = style === 'blur';
  const zoom =
    kind === 'design-open'
      ? isBlur
        ? designZoomUtils.openBlur
        : designZoomUtils.open
      : isBlur
        ? designZoomUtils.closeBlur
        : designZoomUtils.close;
  zoom(() => flushSync(apply), routeUtils.restoreScroll, targets, options).catch((error: unknown) => {
    console.error(error);
  });
};

const runRouteTransition = (from: Route, to: Route, apply: () => void) => {
  const kind = getRouteKind(from, to);
  if ((kind === 'design-open' || kind === 'design-close') && !prefersReducedMotion()) {
    runDesignZoom(kind, from, to, apply);
    return;
  }
  if (!canAnimate()) {
    flushSync(apply);
    routeUtils.restoreScroll();
    return;
  }
  run(kind, async () => {
    flushSync(apply);
    routeUtils.restoreScroll();
    return [];
  });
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
