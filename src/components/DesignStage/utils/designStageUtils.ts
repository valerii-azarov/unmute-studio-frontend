import type { View } from '../../../design/canvasViewUtils';

const GRID_CELL = 135;
const GRID_MIN_SCREEN = 72;
const GRID_MAX_SCREEN = GRID_MIN_SCREEN * 2;

const getGridCell = (scale: number) => {
  let cell = GRID_CELL;

  while (cell * scale < GRID_MIN_SCREEN) cell *= 2;
  while (cell * scale >= GRID_MAX_SCREEN) cell /= 2;
  return cell * scale;
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

const getGridStyle = (view: View) => {
  if (view.scale <= 0) return {};

  const size = getGridCell(view.scale);
  return {
    backgroundSize: `${size}px ${size}px`,
    backgroundPosition: `${wrap(view.x, size)}px ${wrap(view.y, size)}px`,
  };
};

const designStageUtils = {
  getGridStyle,
};

export { designStageUtils };
