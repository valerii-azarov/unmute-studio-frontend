import { imageNodeUtils, type PhotoSource } from '../canvas/ImageNode/utils/imageNodeUtils';
import { brandDrawUtils } from '../utils/brandDrawUtils';
import { EFFECT_COLORS } from './photoPresets';
import type { MaskId, PhotoForm, WatermarkCorner } from './photoTypes';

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
  focusY: number;
  cornerRadius: number;
  form: PhotoForm;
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
  const { image, fit, focusY } = options;
  if (fit === 'contain') {
    const rect = imageNodeUtils.getContainRect(image, frame.width, frame.height);
    context.drawImage(image, frame.x + rect.x, frame.y + rect.y, rect.width, rect.height);
    return { ...rect, x: frame.x + rect.x, y: frame.y + rect.y };
  }
  const crop = imageNodeUtils.getCoverCrop(image, frame.width, frame.height, focusY);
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

const strokeBorder = (context: CanvasRenderingContext2D, form: PhotoForm, path: Path2D, rect: Rect) => {
  const minSide = Math.min(rect.width, rect.height);
  context.save();
  if (form.border === 'thin') {
    context.clip(path);
    context.strokeStyle = EFFECT_COLORS.paper;
    context.lineWidth = THIN_WIDTH * 2;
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
    context.lineWidth = INSET_WIDTH / factor;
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

const drawWatermark = (context: CanvasRenderingContext2D, form: PhotoForm, rect: Rect) => {
  if (!form.watermark) return;

  const height = Math.max(WATERMARK_MIN, Math.min(rect.width, rect.height) * WATERMARK_SIZE);
  const size = { width: brandDrawUtils.getLogoWidth(height), height };
  const position = getWatermarkPosition(form.watermark, rect, size);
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

  strokeBorder(context, form, path, maskFrame);
  if (form.mask === 'disc') strokeDiscRing(context, maskFrame);
  drawWatermark(context, form, form.border === 'polaroid' ? { x: 0, y: 0, width, height } : drawnRect);
};

const normalize = (form: Partial<PhotoForm> | undefined): PhotoForm => ({ ...DEFAULT_FORM, ...form });

const isDefault = (form: PhotoForm) => {
  return form.mask === 'none' && form.border === 'none' && form.watermark === null;
};

const photoFormUtils = {
  DEFAULT_FORM,
  createMaskPath,
  draw,
  normalize,
  isDefault,
};

export { photoFormUtils, type FormDrawOptions };
