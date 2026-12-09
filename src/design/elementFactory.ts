import { FORMATS } from '../content/formats';
import { ui } from '../content/ui';
import { brandDrawUtils } from '../utils/brandDrawUtils';
import type { LoadedImage } from '../utils/imageFileUtils';
import { textLayoutUtils } from '../utils/textLayoutUtils';
import { BRAND_WAVE_BARS, FRAMES } from './frameConstants';
import type {
  BrandElement,
  BrandKind,
  ColorToken,
  DesignDocument,
  DesignElement,
  ImageElement,
  ShapeElement,
  TextElement,
} from './types';

const CASCADE_STEP = 24;
const CASCADE_LIMIT = 12;
const SAME_CENTER_TOLERANCE_PX = 2;
const IMAGE_MAX_SIDE = 600;
const DEFAULT_FOCUS_Y = 50;
const MIC_HEIGHT = 200;
const LOGO_HEIGHT = 80;
const WAVE_HEIGHT = 80;
const WAVE_BASE_HEIGHT = 48;

type TextPreset = 'heading' | 'body' | 'script';

type ShapePreset = 'rect' | 'ellipse' | 'line' | 'muteLine' | 'plate' | 'disc';

type CreatedElement = {
  element: DesignElement;
  index?: number;
};

const TEXT_PRESETS: Record<TextPreset, Omit<TextElement, keyof ElementGeometry | 'type' | 'id' | 'text'>> = {
  heading: {
    font: 'display',
    fontSize: 120,
    fontWeight: 800,
    align: 'left',
    color: 'fg',
    lineHeight: 0.98,
    letterSpacing: -0.045,
  },
  body: {
    font: 'body',
    fontSize: 34,
    fontWeight: 500,
    align: 'left',
    color: 'fg-2',
    lineHeight: 1.38,
    letterSpacing: 0,
  },
  script: {
    font: 'script',
    fontSize: 80,
    fontWeight: 400,
    align: 'left',
    color: 'fg',
    lineHeight: 1.1,
    letterSpacing: 0,
  },
};

const TEXT_WIDTHS: Record<TextPreset, number> = {
  heading: 920,
  body: 700,
  script: 600,
};

type Point = {
  x: number;
  y: number;
};

type AddableBrand = Exclude<BrandKind, 'arrow'>;

type BrandStyle = { color: ColorToken } & ({ brand: 'logo' } | { brand: 'mic' } | { brand: 'soundWave'; bars: number });

type BrandPreset = {
  height: number;
  getWidth: () => number;
  style: BrandStyle;
};

type ElementGeometry = Pick<TextElement, 'x' | 'y' | 'width' | 'height' | 'rotation' | 'opacity'>;

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `el-${crypto.randomUUID()}`;
  return `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};

const getSafeCenter = (document: DesignDocument) => {
  const { width, height } = FORMATS[document.format];
  if (document.format === 'story') {
    const { top, bottom } = FRAMES.story;
    return { x: width / 2, y: top + (height - top - bottom) / 2 };
  }
  return { x: width / 2, y: height / 2 };
};

const isCenteredAt = (element: DesignElement, point: Point) => {
  const centerX = element.x + element.width / 2;
  const centerY = element.y + element.height / 2;
  return (
    Math.abs(centerX - point.x) < SAME_CENTER_TOLERANCE_PX && Math.abs(centerY - point.y) < SAME_CENTER_TOLERANCE_PX
  );
};

const findFreeStep = (document: DesignDocument, center: Point) => {
  const isTaken = (step: number) => {
    const shifted = { x: center.x + step * CASCADE_STEP, y: center.y + step * CASCADE_STEP };
    return document.elements.some((element) => isCenteredAt(element, shifted));
  };
  let step = 0;
  while (step < CASCADE_LIMIT && isTaken(step)) step += 1;
  return step;
};

const place = (document: DesignDocument, width: number, height: number): ElementGeometry => {
  const center = getSafeCenter(document);
  const shift = findFreeStep(document, center) * CASCADE_STEP;
  return {
    x: Math.round(center.x - width / 2) + shift,
    y: Math.round(center.y - height / 2) + shift,
    width,
    height,
    rotation: 0,
    opacity: 1,
  };
};

const createText = (preset: TextPreset, document: DesignDocument): CreatedElement => {
  const style = TEXT_PRESETS[preset];
  const text = ui.freeMode.samples[preset];
  const width = TEXT_WIDTHS[preset];
  const height = textLayoutUtils.layoutText({ ...style, text, width }).height;
  return { element: { ...style, ...place(document, width, height), type: 'text', id: createId(), text } };
};

const createImage = (image: LoadedImage, document: DesignDocument): CreatedElement => {
  const ratio = image.width / Math.max(image.height, 1);
  const width = ratio >= 1 ? IMAGE_MAX_SIDE : Math.round(IMAGE_MAX_SIDE * ratio);
  const height = ratio >= 1 ? Math.round(IMAGE_MAX_SIDE / ratio) : IMAGE_MAX_SIDE;
  const element: ImageElement = {
    ...place(document, width, height),
    type: 'image',
    id: createId(),
    src: image.url,
    focusY: DEFAULT_FOCUS_Y,
    fit: 'cover',
    cornerRadius: 0,
  };
  return { element };
};

type ShapePresetValues = Pick<
  ShapeElement,
  'shape' | 'fill' | 'stroke' | 'strokeWidth' | 'cornerRadius' | 'width' | 'height' | 'rotation'
> & {
  isBackdrop?: boolean;
};

const SHAPE_DEFAULTS = { stroke: null, strokeWidth: 4, cornerRadius: 0, rotation: 0 } as const;

const SHAPE_PRESETS: Record<ShapePreset, ShapePresetValues> = {
  rect: { ...SHAPE_DEFAULTS, shape: 'rect', fill: 'line', cornerRadius: 32, width: 480, height: 320 },
  ellipse: { ...SHAPE_DEFAULTS, shape: 'ellipse', fill: 'line', width: 360, height: 360 },
  line: { ...SHAPE_DEFAULTS, shape: 'line', fill: null, stroke: 'fg', width: 600, height: 4 },
  muteLine: { ...SHAPE_DEFAULTS, shape: 'rect', fill: 'lime', width: 420, height: 12, rotation: -4 },
  plate: { ...SHAPE_DEFAULTS, shape: 'rect', fill: 'lime', width: 440, height: 130, isBackdrop: true },
  disc: { ...SHAPE_DEFAULTS, shape: 'ellipse', fill: 'lime', width: 560, height: 560, isBackdrop: true },
};

const BRAND_PRESETS: Record<AddableBrand, BrandPreset> = {
  logo: {
    height: LOGO_HEIGHT,
    getWidth: () => brandDrawUtils.getLogoWidth(LOGO_HEIGHT),
    style: { brand: 'logo', color: 'fg' },
  },
  mic: {
    height: MIC_HEIGHT,
    getWidth: () => brandDrawUtils.getMicWidth(MIC_HEIGHT),
    style: { brand: 'mic', color: 'fg' },
  },
  soundWave: {
    height: WAVE_HEIGHT,
    getWidth: () => brandDrawUtils.getSoundWaveWidth(BRAND_WAVE_BARS, WAVE_HEIGHT / WAVE_BASE_HEIGHT),
    style: { brand: 'soundWave', bars: BRAND_WAVE_BARS, color: 'wave' },
  },
};

const createShape = (preset: ShapePreset, document: DesignDocument): CreatedElement => {
  const { isBackdrop, width, height, rotation, ...style } = SHAPE_PRESETS[preset];
  const element: ShapeElement = {
    ...place(document, width, height),
    ...style,
    rotation,
    type: 'shape',
    id: createId(),
  };
  return { element, index: isBackdrop ? 0 : undefined };
};

const createBrand = (kind: AddableBrand, document: DesignDocument): CreatedElement => {
  const { height, getWidth, style } = BRAND_PRESETS[kind];
  const element: BrandElement = { ...style, ...place(document, getWidth(), height), type: 'brand', id: createId() };
  return { element };
};

const elementFactory = {
  createId,
  createText,
  createImage,
  createShape,
  createBrand,
};

export { elementFactory, type ShapePreset, type TextPreset };
