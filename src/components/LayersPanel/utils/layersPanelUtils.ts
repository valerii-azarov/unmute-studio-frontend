type LayerDrag = {
  id: string;
  startY: number;
  startIndex: number;
  step: number;
  offset: number;
  targetIndex: number;
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const isBetween = (value: number, first: number, second: number) => {
  return value >= Math.min(first, second) && value <= Math.max(first, second);
};

const getTargetIndex = (drag: LayerDrag, offset: number, rowCount: number) => {
  return clamp(Math.round(drag.startIndex + offset / drag.step), 0, rowCount - 1);
};

const getRowShift = (drag: LayerDrag | null, index: number) => {
  if (!drag || index === drag.startIndex || !isBetween(index, drag.startIndex, drag.targetIndex)) return 0;
  return drag.targetIndex > drag.startIndex ? -drag.step : drag.step;
};

const layersPanelUtils = {
  getTargetIndex,
  getRowShift,
};

export { layersPanelUtils, type LayerDrag };
