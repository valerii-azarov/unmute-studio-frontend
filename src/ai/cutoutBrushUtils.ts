type BrushMode = 'erase' | 'restore';

type BrushPoint = {
  x: number;
  y: number;
};

type BrushStroke = {
  mode: BrushMode;
  radius: number;
  softness: number;
  points: BrushPoint[];
};

type BrushLayers = {
  cutout: HTMLImageElement;
  original: HTMLCanvasElement;
};

const SPACING_SHARE = 0.2;
const STAMP_CACHE_LIMIT = 24;
const SOLID = 'rgba(255, 255, 255, 1)';
const CLEAR = 'rgba(255, 255, 255, 0)';

const stamps = new Map<string, HTMLCanvasElement>();
let scratch: HTMLCanvasElement | null = null;

const createCanvas = (width: number, height: number) => {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  return { canvas, context };
};

const drawStampShape = (context: CanvasRenderingContext2D, radius: number, softness: number) => {
  const gradient = context.createRadialGradient(radius, radius, 0, radius, radius, radius);
  gradient.addColorStop(0, SOLID);
  gradient.addColorStop(Math.max(0, 1 - softness), SOLID);
  gradient.addColorStop(1, CLEAR);
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(radius, radius, radius, 0, Math.PI * 2);
  context.fill();
};

const getStamp = (radius: number, softness: number) => {
  const key = `${radius.toFixed(1)}:${softness.toFixed(2)}`;
  const cached = stamps.get(key);
  if (cached) return cached;

  if (stamps.size >= STAMP_CACHE_LIMIT) stamps.clear();
  const size = Math.max(1, Math.ceil(radius * 2));
  const { canvas, context } = createCanvas(size, size);
  drawStampShape(context, size / 2, softness);
  stamps.set(key, canvas);
  return canvas;
};

const getScratch = (size: number) => {
  scratch ??= document.createElement('canvas');
  if (scratch.width !== size || scratch.height !== size) {
    scratch.width = size;
    scratch.height = size;
  }
  const context = scratch.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  return { canvas: scratch, context };
};

const eraseAt = (context: CanvasRenderingContext2D, stamp: HTMLCanvasElement, left: number, top: number) => {
  context.globalCompositeOperation = 'destination-out';
  context.drawImage(stamp, left, top);
  context.globalCompositeOperation = 'source-over';
};

const restoreAt = (
  context: CanvasRenderingContext2D,
  stamp: HTMLCanvasElement,
  left: number,
  top: number,
  original: HTMLCanvasElement,
) => {
  const patch = getScratch(stamp.width);
  patch.context.globalCompositeOperation = 'source-over';
  patch.context.clearRect(0, 0, stamp.width, stamp.height);
  patch.context.drawImage(stamp, 0, 0);
  patch.context.globalCompositeOperation = 'source-in';
  patch.context.drawImage(original, -left, -top);

  context.globalCompositeOperation = 'destination-over';
  context.drawImage(patch.canvas, left, top);
  context.globalCompositeOperation = 'source-over';
};

const stampAt = (context: CanvasRenderingContext2D, layers: BrushLayers, stroke: BrushStroke, point: BrushPoint) => {
  const stamp = getStamp(stroke.radius, stroke.softness);
  const left = Math.round(point.x - stamp.width / 2);
  const top = Math.round(point.y - stamp.height / 2);
  if (stroke.mode === 'erase') eraseAt(context, stamp, left, top);
  else restoreAt(context, stamp, left, top, layers.original);
};

const drawSegment = (
  context: CanvasRenderingContext2D,
  layers: BrushLayers,
  stroke: BrushStroke,
  from: BrushPoint,
  to: BrushPoint,
) => {
  const distance = Math.hypot(to.x - from.x, to.y - from.y);
  const steps = Math.max(1, Math.ceil(distance / Math.max(1, stroke.radius * SPACING_SHARE)));

  for (let step = 1; step <= steps; step += 1) {
    const amount = step / steps;
    stampAt(context, layers, stroke, { x: from.x + (to.x - from.x) * amount, y: from.y + (to.y - from.y) * amount });
  }
};

const drawStroke = (context: CanvasRenderingContext2D, layers: BrushLayers, stroke: BrushStroke) => {
  const [first, ...rest] = stroke.points;
  if (!first) return;

  stampAt(context, layers, stroke, first);
  rest.reduce((previous, point) => {
    drawSegment(context, layers, stroke, previous, point);
    return point;
  }, first);
};

const replay = (context: CanvasRenderingContext2D, layers: BrushLayers, strokes: BrushStroke[]) => {
  const { width, height } = context.canvas;
  context.clearRect(0, 0, width, height);
  context.drawImage(layers.cutout, 0, 0, width, height);
  strokes.forEach((stroke) => drawStroke(context, layers, stroke));
};

const loadImage = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

const loadLayers = async (cutoutSrc: string, originalSrc: string): Promise<BrushLayers> => {
  const [cutout, originalImage] = await Promise.all([loadImage(cutoutSrc), loadImage(originalSrc)]);
  const { canvas, context } = createCanvas(cutout.naturalWidth, cutout.naturalHeight);
  context.imageSmoothingQuality = 'high';
  context.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
  return { cutout, original: canvas };
};

const cutoutBrushUtils = {
  loadLayers,
  replay,
  stampAt,
  drawSegment,
};

export type { BrushLayers, BrushMode, BrushPoint, BrushStroke };
export { cutoutBrushUtils };
