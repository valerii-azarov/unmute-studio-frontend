import { layoutConfig } from '../config/layoutConfig';

type Point = {
  x: number;
  y: number;
};

let lastPointer: Point | null = null;

const isTouchLayout = () => {
  return window.matchMedia(layoutConfig.touchQuery).matches || window.innerWidth < layoutConfig.desktopMinWidth;
};

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const isWebKitBrowser = () => {
  const agent = navigator.userAgent;
  return /CriOS|FxiOS|EdgiOS/.test(agent) || (/AppleWebKit/.test(agent) && !/Chrome|Chromium|Android/.test(agent));
};

const trackPointer = () => {
  const remember = (event: PointerEvent) => {
    lastPointer = { x: event.clientX, y: event.clientY };
  };
  window.addEventListener('pointerdown', remember, { capture: true, passive: true });
};

const getLastPointer = (): Point => lastPointer ?? { x: window.innerWidth / 2, y: window.innerHeight / 2 };

const deviceUtils = {
  isTouchLayout,
  prefersReducedMotion,
  isWebKitBrowser,
  trackPointer,
  getLastPointer,
};

export { deviceUtils };
