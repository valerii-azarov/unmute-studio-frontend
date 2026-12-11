import { imageNodeUtils, type PhotoSource } from '../canvas/ImageNode/utils/imageNodeUtils';
import { brandDrawUtils } from '../utils/brandDrawUtils';
import { EFFECT_COLORS } from './photoPresets';
import type { MaskId, PhotoFocus, PhotoForm, WatermarkCorner } from './photoTypes';

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type FormDrawOptions = {
  image: PhotoSource;
  width: number;
  height: number;
  fit: 'cover' | 'contain';
  focus: PhotoFocus;
  cornerRadius: number;
  form: PhotoForm;
  unit?: number;
};

const DEFAULT_FORM: PhotoForm = { mask: 'none', border: 'none', watermark: null, watermarkColor: 'paper' };
const STAR_POINTS = 5;
const STAR_INNER = 0.46;
const HEXAGON_SIDES = 6;
const DISC_SHARE = 0.42;
const DISC_RING_GAP = 0.04;
const DISC_RING_WIDTH = 0.012;
const POLAROID_SIDE = 0.055;
const POLAROID_BOTTOM = 0.2;
const THIN_WIDTH = 3;
const INSET_GAP = 0.05;
const INSET_WIDTH = 2;
const LIME_WIDTH = 0.035;
const WATERMARK_SIZE = 0.07;
const WATERMARK_MIN = 16;
const WATERMARK_MARGIN = 0.05;
const WATERMARK_MAX_WIDTH = 0.8;
const ROUNDED_SHARE = 0.18;
const POLAR_STEPS = 120;
const FLOWER_PETALS = 8;
const FLOWER_BASE = 0.76;
const FLOWER_DEPTH = 0.24;
const BLOB_BASE = 0.88;
const BLOB_WAVES = [
  { amplitude: 0.07, frequency: 3, phase: 0.5 },
  { amplitude: 0.05, frequency: 5, phase: 2.1 },
];
const SQUARE_MASKS = new Set<MaskId>(['circle', 'disc', 'star', 'heart', 'hexagon', 'flower', 'blob']);
const MASK_ORDER: MaskId[] = [
  'none',
  'rounded',
  'circle',
  'ellipse',
  'pill',
  'arch',
  'drop',
  'star',
  'heart',
  'hexagon',
  'diamond',
  'triangle',
  'flower',
  'blob',
  'disc',
];
const LITE_MASKS: MaskId[] = ['diamond', 'triangle', 'flower', 'blob'];
const WATERMARK_AREAS: Record<MaskId, number> = {
  none: 1,
  rounded: 0.9,
  pill: 0.75,
  diamond: 0.5,
  triangle: 0.4,
  flower: 0.6,
  blob: 0.65,
  arch: 0.85,
  drop: 0.85,
  ellipse: 0.7,
  circle: 0.7,
  disc: 0.7,
  hexagon: 0.65,
  heart: 0.5,
  star: 0.26,
};

const getSquare = ({ x, y, width, height }: Rect, share = 0.5) => {
  const radius = Math.min(width, height) * share;
  return { centerX: x + width / 2, centerY: y + height / 2, radius };
};

const addPolygon = (path: Path2D, rect: Rect, points: number, getRadius: (index: number) => number) => {
  const { centerX, centerY } = getSquare(rect);
  for (let index = 0; index < points; index += 1) {
    const angle = -Math.PI / 2 + (index / points) * Math.PI * 2;
    const radius = getRadius(index);
    const pointX = centerX + Math.cos(angle) * radius;
    const pointY = centerY + Math.sin(angle) * radius;
    if (index === 0) path.moveTo(pointX, pointY);
    else path.lineTo(pointX, pointY);
  }
  path.closePath();
};

const addPolar = (path: Path2D, rect: Rect, getShare: (angle: number) => number) => {
  const { centerX, centerY, radius } = getSquare(rect);
  for (let index = 0; index <= POLAR_STEPS; index += 1) {
    const angle = (index / POLAR_STEPS) * Math.PI * 2;
    const pointX = centerX + Math.cos(angle) * radius * getShare(angle);
    const pointY = centerY + Math.sin(angle) * radius * getShare(angle);
    if (index === 0) path.moveTo(pointX, pointY);
    else path.lineTo(pointX, pointY);
  }
  path.closePath();
};

const getFlowerShare = (angle: number) => FLOWER_BASE + FLOWER_DEPTH * Math.abs(Math.cos((angle * FLOWER_PETALS) / 2));

const getBlobShare = (angle: number) => {
  return BLOB_WAVES.reduce(
    (share, { amplitude, frequency, phase }) => share + amplitude * Math.sin(angle * frequency + phase),
    BLOB_BASE,
  );
};

const addLines = (path: Path2D, points: [number, number][]) => {
  points.forEach(([pointX, pointY], index) =>
    index === 0 ? path.moveTo(pointX, pointY) : path.lineTo(pointX, pointY),
  );
  path.closePath();
};

const addHeart = (path: Path2D, rect: Rect) => {
  const { centerX, centerY, radius } = getSquare(rect);
  const size = radius * 2;
  const left = centerX - radius;
  const top = centerY - radius;
  path.moveTo(centerX, top + size * 0.95);
  path.bezierCurveTo(
    left - size * 0.1,
    top + size * 0.55,
    left + size * 0.05,
    top + size * 0.02,
    centerX,
    top + size * 0.28,
  );
  path.bezierCurveTo(
    left + size * 0.95,
    top + size * 0.02,
    left + size * 1.1,
    top + size * 0.55,
    centerX,
    top + size * 0.95,
  );
  path.closePath();
};

const createMaskPath = (mask: MaskId, rect: Rect, cornerRadius: number) => {
  const path = new Path2D();
  const { x, y, width, height } = rect;
  const square = getSquare(rect);

  switch (mask) {
    case 'circle':
      path.arc(square.centerX, square.centerY, square.radius, 0, Math.PI * 2);
      break;
    case 'disc':
      path.arc(square.centerX, square.centerY, getSquare(rect, DISC_SHARE).radius, 0, Math.PI * 2);
      break;
    case 'ellipse':
      path.ellipse(x + width / 2, y + height / 2, width / 2, height / 2, 0, 0, Math.PI * 2);
      break;
    case 'arch':
      path.roundRect(x, y, width, height, [Math.min(width / 2, height), Math.min(width / 2, height), 0, 0]);
      break;
    case 'drop':
      path.roundRect(x, y, width, height, [0, square.radius, square.radius, square.radius]);
      break;
    case 'star':
      addPolygon(path, rect, STAR_POINTS * 2, (index) =>
        index % 2 === 0 ? square.radius : square.radius * STAR_INNER,
      );
      break;
    case 'heart':
      addHeart(path, rect);
      break;
    case 'hexagon':
      addPolygon(path, rect, HEXAGON_SIDES, () => square.radius);
      break;
    case 'rounded':
      path.roundRect(x, y, width, height, Math.min(width, height) * ROUNDED_SHARE);
      break;
    case 'pill':
      path.roundRect(x, y, width, height, Math.min(width, height) / 2);
      break;
    case 'diamond':
      addLines(path, [
        [x + width / 2, y],
        [x + width, y + height / 2],
        [x + width / 2, y + height],
        [x, y + height / 2],
      ]);
      break;
    case 'triangle':
      addLines(path, [
        [x + width / 2, y],
        [x + width, y + height],
        [x, y + height],
      ]);
      break;
    case 'flower':
      addPolar(path, rect, getFlowerShare);
      break;
    case 'blob':
      addPolar(path, rect, getBlobShare);
      break;
    default:
      path.roundRect(x, y, width, height, Math.min(cornerRadius, width / 2, height / 2));
  }
  return path;
};

const getPhotoRect = (width: number, height: number, form: PhotoForm): Rect => {
  if (form.border !== 'polaroid') return { x: 0, y: 0, width, height };

  const side = Math.min(width, height) * POLAROID_SIDE;
  const bottom = height * POLAROID_BOTTOM;
  return { x: side, y: side, width: width - side * 2, height: height - side - bottom };
};

const drawImage = (context: CanvasRenderingContext2D, options: FormDrawOptions, frame: Rect) => {
  const { image, fit, focus } = options;
  if (fit === 'contain') {
    const rect = imageNodeUtils.getContainRect(image, frame.width, frame.height);
    context.drawImage(image, frame.x + rect.x, frame.y + rect.y, rect.width, rect.height);
    return { ...rect, x: frame.x + rect.x, y: frame.y + rect.y };
  }
  const crop = imageNodeUtils.getCoverCrop(image, frame.width, frame.height, focus);
  context.drawImage(image, crop.x, crop.y, crop.width, crop.height, frame.x, frame.y, frame.width, frame.height);
  return frame;
};

const getMaskFrame = (options: FormDrawOptions, photoRect: Rect) => {
  if (options.fit === 'cover') return photoRect;

  const rect = imageNodeUtils.getContainRect(options.image, photoRect.width, photoRect.height);
  return { ...rect, x: photoRect.x + rect.x, y: photoRect.y + rect.y };
};

const scaleAround = (context: CanvasRenderingContext2D, rect: Rect, factor: number) => {
  const centerX = rect.x + rect.width / 2;
  const centerY = rect.y + rect.height / 2;
  context.translate(centerX, centerY);
  context.scale(factor, factor);
  context.translate(-centerX, -centerY);
};

const strokeBorder = (context: CanvasRenderingContext2D, options: FormDrawOptions, path: Path2D, rect: Rect) => {
  const { form, unit = 1 } = options;
  const minSide = Math.min(rect.width, rect.height);
  context.save();
  if (form.border === 'thin') {
    context.clip(path);
    context.strokeStyle = EFFECT_COLORS.paper;
    context.lineWidth = THIN_WIDTH * unit * 2;
    context.stroke(path);
  }
  if (form.border === 'lime') {
    context.clip(path);
    context.strokeStyle = EFFECT_COLORS.lime;
    context.lineWidth = minSide * LIME_WIDTH * 2;
    context.stroke(path);
  }
  if (form.border === 'inset') {
    const factor = 1 - (INSET_GAP * 2 * minSide) / Math.max(rect.width, rect.height);
    scaleAround(context, rect, factor);
    context.strokeStyle = EFFECT_COLORS.paper;
    context.lineWidth = (INSET_WIDTH * unit) / factor;
    context.stroke(path);
  }
  context.restore();
};

const strokeDiscRing = (context: CanvasRenderingContext2D, rect: Rect) => {
  const { centerX, centerY, radius } = getSquare(rect, DISC_SHARE);
  const minSide = Math.min(rect.width, rect.height);
  context.save();
  context.strokeStyle = EFFECT_COLORS.lime;
  context.lineWidth = Math.max(2, minSide * DISC_RING_WIDTH);
  context.beginPath();
  context.arc(centerX, centerY, radius + minSide * DISC_RING_GAP, 0, Math.PI * 2);
  context.stroke();
  context.restore();
};

const getWatermarkPosition = (corner: WatermarkCorner, rect: Rect, size: { width: number; height: number }) => {
  const margin = Math.min(rect.width, rect.height) * WATERMARK_MARGIN;
  const isLeft = corner === 'topLeft' || corner === 'bottomLeft';
  const isTop = corner === 'topLeft' || corner === 'topRight';
  return {
    x: isLeft ? rect.x + margin : rect.x + rect.width - margin - size.width,
    y: isTop ? rect.y + margin : rect.y + rect.height - margin - size.height,
  };
};

const getWatermarkColor = (form: PhotoForm) => {
  const isHidden = form.border === 'polaroid' && form.watermarkColor === 'paper';
  return EFFECT_COLORS[isHidden ? 'ink' : form.watermarkColor];
};

const getWatermarkArea = (mask: MaskId, rect: Rect): Rect => {
  const square = getSquare(rect, mask === 'disc' ? DISC_SHARE : 0.5);
  const bounds = SQUARE_MASKS.has(mask)
    ? { centerX: square.centerX, centerY: square.centerY, width: square.radius * 2, height: square.radius * 2 }
    : { centerX: rect.x + rect.width / 2, centerY: rect.y + rect.height / 2, width: rect.width, height: rect.height };
  const width = bounds.width * WATERMARK_AREAS[mask];
  const height = bounds.height * WATERMARK_AREAS[mask];
  return { x: bounds.centerX - width / 2, y: bounds.centerY - height / 2, width, height };
};

const getWatermarkSize = (area: Rect, photoRect: Rect, unit: number) => {
  const preferred = Math.max(WATERMARK_MIN * unit, Math.min(photoRect.width, photoRect.height) * WATERMARK_SIZE);
  const width = brandDrawUtils.getLogoWidth(preferred);
  const fit = Math.min(1, (area.width * WATERMARK_MAX_WIDTH) / width);
  return { width: width * fit, height: preferred * fit };
};

const drawWatermark = (context: CanvasRenderingContext2D, options: FormDrawOptions, area: Rect, photoRect: Rect) => {
  const { form, unit = 1 } = options;
  if (!form.watermark) return;

  const size = getWatermarkSize(area, photoRect, unit);
  const position = getWatermarkPosition(form.watermark, area, size);
  context.save();
  context.translate(position.x, position.y);
  brandDrawUtils.drawLogo(context, size.width, size.height, getWatermarkColor(form));
  context.restore();
};

const draw = (context: CanvasRenderingContext2D, options: FormDrawOptions) => {
  const { width, height, form, cornerRadius } = options;
  const photoRect = getPhotoRect(width, height, form);

  if (form.border === 'polaroid') {
    context.fillStyle = EFFECT_COLORS.paper;
    context.fill(createMaskPath('none', { x: 0, y: 0, width, height }, cornerRadius));
  }

  const maskFrame = getMaskFrame(options, photoRect);
  const radius = form.border === 'polaroid' ? 0 : cornerRadius;
  const path = createMaskPath(form.mask, maskFrame, radius);
  context.save();
  context.clip(path);
  const drawnRect = drawImage(context, options, photoRect);
  context.restore();

  strokeBorder(context, options, path, maskFrame);
  if (form.mask === 'disc') strokeDiscRing(context, maskFrame);
  const watermarkArea =
    form.border === 'polaroid' ? { x: 0, y: 0, width, height } : getWatermarkArea(form.mask, drawnRect);
  drawWatermark(context, options, watermarkArea, drawnRect);
};

const normalize = (form: Partial<PhotoForm> | undefined): PhotoForm => ({ ...DEFAULT_FORM, ...form });

const isDefault = (form: PhotoForm) => {
  return form.mask === 'none' && form.border === 'none' && form.watermark === null;
};

const photoFormUtils = {
  DEFAULT_FORM,
  MASK_ORDER,
  LITE_MASKS,
  createMaskPath,
  draw,
  normalize,
  isDefault,
};

export { photoFormUtils, type FormDrawOptions };
