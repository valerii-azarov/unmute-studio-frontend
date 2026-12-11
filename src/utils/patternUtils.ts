import type { PatternId } from '../design/types';

const TILE_RESOLUTION = 2;
const GRAIN_DOTS = 90;
const GRAIN_SEED = 7;
const SEED_MULTIPLIER = 16807;
const SEED_MODULUS = 2147483647;

const PATTERN_IDS: PatternId[] = ['dots', 'grid', 'lines', 'stripes', 'checker', 'plus', 'waves', 'zigzag', 'grain'];

type TileDraw = (context: CanvasRenderingContext2D, size: number) => void;

const getStroke = (size: number) => Math.max(1.5, size * 0.04);

const createRandom = (seed: number) => {
  let state = seed;
  return () => {
    state = (state * SEED_MULTIPLIER) % SEED_MODULUS;
    return state / SEED_MODULUS;
  };
};

const drawDots: TileDraw = (context, size) => {
  context.beginPath();
  context.arc(size / 2, size / 2, size * 0.12, 0, Math.PI * 2);
  context.fill();
};

const drawGrid: TileDraw = (context, size) => {
  const stroke = getStroke(size);
  context.fillRect(0, 0, size, stroke);
  context.fillRect(0, 0, stroke, size);
};

const drawLines: TileDraw = (context, size) => context.fillRect(0, size / 2, size, getStroke(size));

const drawStripes: TileDraw = (context, size) => {
  context.lineWidth = size * 0.18;
  context.beginPath();
  for (const offset of [-size, 0, size]) {
    context.moveTo(offset, size);
    context.lineTo(offset + size, 0);
  }
  context.stroke();
};

const drawChecker: TileDraw = (context, size) => {
  context.fillRect(0, 0, size / 2, size / 2);
  context.fillRect(size / 2, size / 2, size / 2, size / 2);
};

const drawPlus: TileDraw = (context, size) => {
  const arm = size * 0.14;
  const stroke = getStroke(size) * 1.4;
  context.fillRect(size / 2 - arm, size / 2 - stroke / 2, arm * 2, stroke);
  context.fillRect(size / 2 - stroke / 2, size / 2 - arm, stroke, arm * 2);
};

const drawWaves: TileDraw = (context, size) => {
  context.lineWidth = getStroke(size) * 1.2;
  context.beginPath();
  context.moveTo(0, size / 2);
  context.bezierCurveTo(size * 0.2, size * 0.18, size * 0.3, size * 0.18, size / 2, size / 2);
  context.bezierCurveTo(size * 0.7, size * 0.82, size * 0.8, size * 0.82, size, size / 2);
  context.stroke();
};

const drawZigzag: TileDraw = (context, size) => {
  context.lineWidth = getStroke(size) * 1.2;
  context.lineJoin = 'miter';
  context.beginPath();
  context.moveTo(0, size * 0.65);
  context.lineTo(size / 2, size * 0.35);
  context.lineTo(size, size * 0.65);
  context.stroke();
};

const drawGrain: TileDraw = (context, size) => {
  const random = createRandom(GRAIN_SEED);
  const radius = Math.max(1, size * 0.022);
  for (let index = 0; index < GRAIN_DOTS; index += 1) {
    context.beginPath();
    context.arc(random() * size, random() * size, radius * (0.5 + random()), 0, Math.PI * 2);
    context.fill();
  }
};

const TILE_DRAWS: Record<PatternId, TileDraw> = {
  dots: drawDots,
  grid: drawGrid,
  lines: drawLines,
  stripes: drawStripes,
  checker: drawChecker,
  plus: drawPlus,
  waves: drawWaves,
  zigzag: drawZigzag,
  grain: drawGrain,
};

const createTile = (id: PatternId, size: number, color: string) => {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(size * TILE_RESOLUTION);
  canvas.height = Math.round(size * TILE_RESOLUTION);
  const context = canvas.getContext('2d');
  if (!context) return canvas;

  context.scale(canvas.width / size, canvas.height / size);
  context.fillStyle = color;
  context.strokeStyle = color;
  TILE_DRAWS[id](context, size);
  return canvas;
};

const fillPattern = (context: CanvasRenderingContext2D, tile: HTMLCanvasElement, width: number, height: number) => {
  const pattern = context.createPattern(tile, 'repeat');
  if (!pattern) return;

  pattern.setTransform(new DOMMatrix().scale(1 / TILE_RESOLUTION));
  context.fillStyle = pattern;
  context.fillRect(0, 0, width, height);
};

const patternUtils = {
  PATTERN_IDS,
  createTile,
  fillPattern,
};

export { patternUtils };
