type Point = {
  x: number;
  y: number;
};

type Size = {
  width: number;
  height: number;
};

type View = Point & {
  scale: number;
};

type Rect = Point & Size;

const MIN_SCALE = 0.05;
const MAX_SCALE = 8;
const ZOOM_PRESETS = [0.05, 0.1, 0.25, 0.5, 0.75, 1, 1.5, 2, 3, 4, 6, 8];
const RECT_MARGIN = 0.8;
const PRESET_EPSILON = 0.001;

const clampScale = (scale: number) => Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));

const getFitScale = (area: Size, content: Size) => {
  if (area.width <= 0 || area.height <= 0) return 0;
  return Math.min(area.width / content.width, area.height / content.height);
};

const getCenter = (area: Rect): Point => ({ x: area.x + area.width / 2, y: area.y + area.height / 2 });

const centerRect = (area: Rect, rect: Rect, scale: number): View => {
  const center = getCenter(area);
  return {
    scale,
    x: center.x - (rect.x + rect.width / 2) * scale,
    y: center.y - (rect.y + rect.height / 2) * scale,
  };
};

const fitPage = (area: Rect, page: Size): View => {
  return centerRect(area, { x: 0, y: 0, ...page }, getFitScale(area, page));
};

const zoomAt = (view: View, nextScale: number, anchor: Point): View => {
  const scale = clampScale(nextScale);
  const ratio = scale / view.scale;
  return { scale, x: anchor.x - (anchor.x - view.x) * ratio, y: anchor.y - (anchor.y - view.y) * ratio };
};

const getNextPreset = (scale: number) => ZOOM_PRESETS.find((preset) => preset > scale + PRESET_EPSILON) ?? MAX_SCALE;

const getPreviousPreset = (scale: number) => {
  return [...ZOOM_PRESETS].reverse().find((preset) => preset < scale - PRESET_EPSILON) ?? MIN_SCALE;
};

const fitRect = (area: Rect, rect: Rect): View => {
  const scale = clampScale(getFitScale(area, rect) * RECT_MARGIN);
  return centerRect(area, rect, scale);
};

const canvasViewUtils = {
  clampScale,
  fitPage,
  fitRect,
  zoomAt,
  getCenter,
  getNextPreset,
  getPreviousPreset,
};

export type { Point, Rect, Size, View };
export { canvasViewUtils };
