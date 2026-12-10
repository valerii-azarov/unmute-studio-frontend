const STROKE_SHARE = 0.06;
const STROKE_MIN = 4;
const STROKE_MAX = 18;
const CIRCLE_TURNS = 1.12;
const CIRCLE_STEPS = 72;
const CIRCLE_SHRINK = 0.07;
const CIRCLE_TILT = 0.06;
const UNDERLINE_WAVES = 2.5;
const UNDERLINE_STEPS = 60;
const UNDERLINE_AMPLITUDE = 0.22;
const UNDERLINE_RISE = 0.18;
const CURL_STEPS = 80;
const CURL_LOOP = 2.4;
const CURL_START = -2.7;
const CURL_END = 2.9;
const CURL_DRIFT = 0.35;
const HEAD_RATIO = 3.2;
const HEAD_ANGLE = Math.PI / 6;
const CORNER_SHARE = 0.18;
const EQUALIZER_LEVELS = [0.35, 0.62, 0.9, 0.5, 1, 0.72, 0.44, 0.82, 0.3];
const EQUALIZER_GAP_RATIO = 0.6;

type Point = {
  x: number;
  y: number;
};

const getStroke = (width: number, height: number) => {
  return Math.max(STROKE_MIN, Math.min(STROKE_MAX, Math.min(width, height) * STROKE_SHARE));
};

const prepare = (context: CanvasRenderingContext2D, color: string, lineWidth: number) => {
  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = lineWidth;
  context.lineCap = 'round';
  context.lineJoin = 'round';
};

const strokePoints = (context: CanvasRenderingContext2D, points: Point[]) => {
  context.beginPath();
  points.forEach((point, index) => (index === 0 ? context.moveTo(point.x, point.y) : context.lineTo(point.x, point.y)));
  context.stroke();
};

const fitPoints = (points: Point[], width: number, height: number, padding: number) => {
  const xs = points.map((point) => point.x);
  const ys = points.map((point) => point.y);
  const left = Math.min(...xs);
  const top = Math.min(...ys);
  const scaleX = (width - padding * 2) / (Math.max(...xs) - left || 1);
  const scaleY = (height - padding * 2) / (Math.max(...ys) - top || 1);
  return points.map((point) => ({ x: padding + (point.x - left) * scaleX, y: padding + (point.y - top) * scaleY }));
};

const drawScribbleCircle = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const lineWidth = getStroke(width, height);
  const points = Array.from({ length: CIRCLE_STEPS + 1 }, (_, index) => {
    const progress = (index / CIRCLE_STEPS) * CIRCLE_TURNS;
    const angle = Math.PI * 0.85 + progress * Math.PI * 2;
    const shrink = 1 - CIRCLE_SHRINK * progress;
    return { x: Math.cos(angle) * shrink, y: Math.sin(angle) * shrink + CIRCLE_TILT * Math.cos(angle) };
  });
  context.save();
  prepare(context, color, lineWidth);
  strokePoints(context, fitPoints(points, width, height, lineWidth));
  context.restore();
};

const drawScribbleUnderline = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const lineWidth = getStroke(width, height);
  const points = Array.from({ length: UNDERLINE_STEPS + 1 }, (_, index) => {
    const progress = index / UNDERLINE_STEPS;
    const wave = Math.sin(progress * Math.PI * 2 * UNDERLINE_WAVES) * UNDERLINE_AMPLITUDE;
    return { x: progress, y: wave - progress * UNDERLINE_RISE };
  });
  context.save();
  prepare(context, color, lineWidth);
  strokePoints(context, fitPoints(points, width, height, lineWidth));
  context.restore();
};

const drawArrowHead = (context: CanvasRenderingContext2D, tip: Point, from: Point, size: number) => {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  strokePoints(context, [
    { x: tip.x - size * Math.cos(angle - HEAD_ANGLE), y: tip.y - size * Math.sin(angle - HEAD_ANGLE) },
    tip,
    { x: tip.x - size * Math.cos(angle + HEAD_ANGLE), y: tip.y - size * Math.sin(angle + HEAD_ANGLE) },
  ]);
};

const drawCurlyArrow = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const lineWidth = getStroke(width, height);
  const head = lineWidth * HEAD_RATIO;
  const raw = Array.from({ length: CURL_STEPS + 1 }, (_, index) => {
    const angle = CURL_START + ((CURL_END - CURL_START) * index) / CURL_STEPS;
    return { x: angle - CURL_LOOP * Math.sin(angle), y: angle * CURL_DRIFT - CURL_LOOP * Math.cos(angle) };
  });
  const points = fitPoints(raw, width, height, lineWidth + head / 2);
  context.save();
  prepare(context, color, lineWidth);
  strokePoints(context, points);
  drawArrowHead(context, points[points.length - 1], points[points.length - 4], head);
  context.restore();
};

const drawCorners = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const lineWidth = getStroke(width, height) / 2;
  const size = Math.min(width, height) * CORNER_SHARE;
  const inset = lineWidth / 2;
  const right = width - inset;
  const bottom = height - inset;
  context.save();
  prepare(context, color, lineWidth);
  context.lineCap = 'square';
  strokePoints(context, [
    { x: inset, y: inset + size },
    { x: inset, y: inset },
    { x: inset + size, y: inset },
  ]);
  strokePoints(context, [
    { x: right - size, y: inset },
    { x: right, y: inset },
    { x: right, y: inset + size },
  ]);
  strokePoints(context, [
    { x: right, y: bottom - size },
    { x: right, y: bottom },
    { x: right - size, y: bottom },
  ]);
  strokePoints(context, [
    { x: inset + size, y: bottom },
    { x: inset, y: bottom },
    { x: inset, y: bottom - size },
  ]);
  context.restore();
};

const drawEqualizer = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const count = EQUALIZER_LEVELS.length;
  const barWidth = width / (count + (count - 1) * EQUALIZER_GAP_RATIO);
  const gap = barWidth * EQUALIZER_GAP_RATIO;
  context.save();
  context.fillStyle = color;
  EQUALIZER_LEVELS.forEach((level, index) => {
    const barHeight = Math.max(barWidth, height * level);
    context.beginPath();
    context.roundRect(index * (barWidth + gap), height - barHeight, barWidth, barHeight, barWidth / 2);
    context.fill();
  });
  context.restore();
};

const brandMarkUtils = {
  drawScribbleCircle,
  drawScribbleUnderline,
  drawCurlyArrow,
  drawCorners,
  drawEqualizer,
};

export { brandMarkUtils };
