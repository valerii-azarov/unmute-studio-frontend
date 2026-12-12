import type { View } from '../../../design/canvasViewUtils';

const GRID_CELLS = [5, 10, 27, 54, 135, 270, 540, 1080];
const GRID_MIN_SCREEN = 72;

const getGridCell = (scale: number) => {
  return GRID_CELLS.find((cell) => cell * scale >= GRID_MIN_SCREEN) ?? GRID_CELLS[GRID_CELLS.length - 1];
};

const wrap = (value: number, size: number) => ((value % size) + size) % size;

const getGridStyle = (view: View) => {
  if (view.scale <= 0) return {};

  const size = getGridCell(view.scale) * view.scale;
  return {
    backgroundSize: `${size}px ${size}px`,
    backgroundPosition: `${wrap(view.x, size)}px ${wrap(view.y, size)}px`,
  };
};

const designStageUtils = {
  getGridCell,
  getGridStyle,
};

export { designStageUtils };
