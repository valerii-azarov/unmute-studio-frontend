import { FORMATS } from '../content/formats';
import { ui } from '../content/ui';
import { brandDrawUtils } from '../utils/brandDrawUtils';
import type { LoadedImage } from '../utils/imageFileUtils';
import { photoFormUtils } from '../photo/photoFormUtils';
import type { MaskId } from '../photo/photoTypes';
import { tableLayoutUtils } from '../utils/tableLayoutUtils';
import { collageUtils } from './collageUtils';
import { stickerArt, type StickerGroup } from './stickerArt';
import { textLayoutUtils } from '../utils/textLayoutUtils';
import { BRAND_WAVE_BARS, FRAMES } from './frameConstants';
import type { TextLine } from '../content/textPresets';
import { textStyles, type TextPreset } from './textStyles';
import type {
  BrandElement,
  CollageLayout,
  BrandKind,
  ColorToken,
  DesignDocument,
  DesignElement,
  IconElement,
  IconId,
  ImageElement,
  QrElement,
  ShapeElement,
  StickerElement,
  StickerId,
  TableElement,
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
const QR_SIZE = 320;
const QR_DEFAULT_VALUE = 'https://instagram.com/unmute.ua';
const TABLE_WIDTH = 820;
const TABLE_FONT_SIZE = 30;
const TEXT_GROUP_GAP = 28;
const DIMMER_OPACITY = 0.5;
const ICON_SIZE = 160;
const STICKER_TEXT_COLORS: Record<StickerGroup, ColorToken> = {
  marks: 'on-lime',
  badges: 'on-lime',
  social: 'bg',
  icons: 'bg',
};
const ICON_STROKE_WIDTH = 2;

type ShapePreset =
  | 'rect'
  | 'ellipse'
  | 'line'
  | 'triangle'
  | 'polygon'
  | 'star'
  | 'arrow'
  | 'bubble'
  | 'badge'
  | 'dashedLine'
  | 'dottedLine'
  | 'arrowLine'
  | 'bentLine'
  | 'muteLine'
  | 'plate'
  | 'disc';

type CreatedElement = {
  element: DesignElement;
  index?: number;
};

type Point = {
  x: number;
  y: number;
};

type AddableBrand = Exclude<BrandKind, 'arrow'>;

type BrandStyle = BrandElement extends infer Brand
  ? Brand extends BrandElement
    ? Omit<Brand, keyof ElementGeometry | 'id' | 'type'>
    : never
  : never;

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

const measureLine = ({ preset, text, patch }: TextLine) => {
  const style = { ...textStyles.TEXT_PRESETS[preset], ...patch };
  const width = textStyles.TEXT_PRESET_WIDTHS[preset];
  const height = Math.round(textLayoutUtils.layoutText({ ...style, text, width }).height);
  return { style, text, width, height };
};

const createText = (preset: TextPreset, document: DesignDocument, line?: TextLine): CreatedElement => {
  const { style, text, width, height } = measureLine(line ?? { preset, text: ui.freeMode.samples[preset] });
  return { element: { ...style, ...place(document, width, height), type: 'text', id: createId(), text } };
};

const createTextGroup = (lines: TextLine[], document: DesignDocument): TextElement[] => {
  const measured = lines.map(measureLine);
  const width = Math.max(...measured.map((line) => line.width));
  const height = measured.reduce((sum, line) => sum + line.height, 0) + TEXT_GROUP_GAP * (lines.length - 1);
  const box = place(document, width, height);
  const groupId = createId();
  let y = box.y;
  return measured.map(({ style, text, width: lineWidth, height: lineHeight }) => {
    const element: TextElement = {
      ...style,
      ...box,
      y,
      width: lineWidth,
      height: lineHeight,
      type: 'text',
      id: createId(),
      text,
      groupId,
    };
    y += lineHeight + TEXT_GROUP_GAP;
    return element;
  });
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

const createImages = (images: LoadedImage[], document: DesignDocument): ImageElement[] => {
  return images.reduce<ImageElement[]>((created, image) => {
    const current = { ...document, elements: [...document.elements, ...created] };
    const { element } = createImage(image, current);
    return element.type === 'image' ? [...created, element] : created;
  }, []);
};

const createBackgroundImage = (image: LoadedImage, document: DesignDocument): ImageElement => {
  const { width, height } = FORMATS[document.format];
  return {
    x: 0,
    y: 0,
    width,
    height,
    rotation: 0,
    opacity: 1,
    type: 'image',
    id: createId(),
    src: image.url,
    focusY: DEFAULT_FOCUS_Y,
    fit: 'cover',
    cornerRadius: 0,
  };
};

const createDimmer = (document: DesignDocument): ShapeElement => {
  const { width, height } = FORMATS[document.format];
  return {
    x: 0,
    y: 0,
    width,
    height,
    rotation: 0,
    opacity: DIMMER_OPACITY,
    type: 'shape',
    id: createId(),
    shape: 'rect',
    fill: 'bg',
    stroke: null,
    strokeWidth: 0,
    cornerRadius: 0,
  };
};

const createSticker = (id: StickerId, document: DesignDocument): CreatedElement => {
  const art = stickerArt.STICKER_ART[id];
  const isWide = art.width >= art.height;
  const width = isWide ? art.size : Math.round((art.size * art.width) / art.height);
  const height = isWide ? Math.round((art.size * art.height) / art.width) : art.size;
  const element: StickerElement = {
    ...place(document, width, height),
    type: 'sticker',
    id: createId(),
    sticker: id,
    color: art.group === 'icons' || art.group === 'social' ? 'fg' : 'lime',
    text: art.text,
    textColor: art.text ? STICKER_TEXT_COLORS[art.group] : undefined,
  };
  return { element };
};

const createIcon = (icon: IconId, document: DesignDocument): CreatedElement => {
  const element: IconElement = {
    ...place(document, ICON_SIZE, ICON_SIZE),
    type: 'icon',
    id: createId(),
    icon,
    color: 'fg',
    strokeWidth: ICON_STROKE_WIDTH,
  };
  return { element };
};

const FRAME_SIZES: Record<MaskId, { width: number; height: number; cornerRadius: number }> = {
  none: { width: 600, height: 750, cornerRadius: 24 },
  circle: { width: 600, height: 600, cornerRadius: 0 },
  ellipse: { width: 680, height: 520, cornerRadius: 0 },
  arch: { width: 520, height: 680, cornerRadius: 0 },
  drop: { width: 600, height: 600, cornerRadius: 0 },
  star: { width: 600, height: 600, cornerRadius: 0 },
  heart: { width: 600, height: 600, cornerRadius: 0 },
  hexagon: { width: 600, height: 600, cornerRadius: 0 },
  disc: { width: 600, height: 600, cornerRadius: 0 },
  rounded: { width: 600, height: 600, cornerRadius: 0 },
  pill: { width: 440, height: 720, cornerRadius: 0 },
  diamond: { width: 600, height: 600, cornerRadius: 0 },
  triangle: { width: 640, height: 560, cornerRadius: 0 },
  flower: { width: 600, height: 600, cornerRadius: 0 },
  blob: { width: 600, height: 600, cornerRadius: 0 },
};

const createFrame = (mask: MaskId, document: DesignDocument): CreatedElement => {
  const { width, height, cornerRadius } = FRAME_SIZES[mask];
  const element: ImageElement = {
    ...place(document, width, height),
    type: 'image',
    id: createId(),
    src: '',
    focusY: DEFAULT_FOCUS_Y,
    fit: 'cover',
    cornerRadius,
    isFrame: true,
    form: mask === 'none' ? undefined : { ...photoFormUtils.DEFAULT_FORM, mask },
  };
  return { element };
};

const createCollage = (layout: CollageLayout, document: DesignDocument): ImageElement[] => {
  const size = collageUtils.COLLAGE_SIZE;
  const box = place(document, size, size);
  const groupId = createId();
  const rects = collageUtils.getCellRects(layout, box, collageUtils.DEFAULT_GAP);
  return rects.map((rect, index) => ({
    ...box,
    ...rect,
    type: 'image',
    id: createId(),
    src: '',
    focusY: DEFAULT_FOCUS_Y,
    fit: 'cover',
    cornerRadius: 0,
    isFrame: true,
    groupId,
    collage: { layout, index, gap: collageUtils.DEFAULT_GAP },
  }));
};

type ShapePresetValues = Pick<
  ShapeElement,
  'shape' | 'fill' | 'stroke' | 'strokeWidth' | 'cornerRadius' | 'width' | 'height' | 'rotation'
> &
  Partial<Pick<ShapeElement, 'sides' | 'dash' | 'arrowEnd' | 'bend'>> & {
    isBackdrop?: boolean;
  };

const SHAPE_DEFAULTS = { stroke: null, strokeWidth: 4, cornerRadius: 0, rotation: 0 } as const;

const SHAPE_PRESETS: Record<ShapePreset, ShapePresetValues> = {
  rect: { ...SHAPE_DEFAULTS, shape: 'rect', fill: 'line', cornerRadius: 32, width: 480, height: 320 },
  ellipse: { ...SHAPE_DEFAULTS, shape: 'ellipse', fill: 'line', width: 360, height: 360 },
  line: { ...SHAPE_DEFAULTS, shape: 'line', fill: null, stroke: 'fg', width: 600, height: 4 },
  triangle: { ...SHAPE_DEFAULTS, shape: 'triangle', fill: 'line', cornerRadius: 12, width: 360, height: 320 },
  polygon: { ...SHAPE_DEFAULTS, shape: 'polygon', fill: 'line', cornerRadius: 12, width: 360, height: 360, sides: 6 },
  star: { ...SHAPE_DEFAULTS, shape: 'star', fill: 'lime', cornerRadius: 6, width: 360, height: 360, sides: 5 },
  arrow: { ...SHAPE_DEFAULTS, shape: 'arrow', fill: 'lime', cornerRadius: 6, width: 420, height: 200 },
  bubble: { ...SHAPE_DEFAULTS, shape: 'bubble', fill: 'fg', cornerRadius: 36, width: 480, height: 300 },
  badge: { ...SHAPE_DEFAULTS, shape: 'badge', fill: 'lime', width: 300, height: 300, sides: 18 },
  dashedLine: { ...SHAPE_DEFAULTS, shape: 'line', fill: null, stroke: 'fg', width: 600, height: 4, dash: 'dashed' },
  dottedLine: { ...SHAPE_DEFAULTS, shape: 'line', fill: null, stroke: 'fg', width: 600, height: 8, dash: 'dotted' },
  arrowLine: { ...SHAPE_DEFAULTS, shape: 'line', fill: null, stroke: 'lime', width: 500, height: 6, arrowEnd: true },
  bentLine: { ...SHAPE_DEFAULTS, shape: 'line', fill: null, stroke: 'fg', width: 500, height: 126, bend: 120 },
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
  scribbleCircle: { height: 260, getWidth: () => 420, style: { brand: 'scribbleCircle', color: 'lime' } },
  scribbleUnderline: { height: 60, getWidth: () => 420, style: { brand: 'scribbleUnderline', color: 'lime' } },
  curlyArrow: { height: 220, getWidth: () => 300, style: { brand: 'curlyArrow', color: 'lime' } },
  corners: { height: 420, getWidth: () => 420, style: { brand: 'corners', color: 'lime' } },
  equalizer: { height: 160, getWidth: () => 240, style: { brand: 'equalizer', color: 'lime' } },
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

const createQr = (document: DesignDocument): CreatedElement => {
  const element: QrElement = {
    ...place(document, QR_SIZE, QR_SIZE),
    type: 'qr',
    id: createId(),
    value: QR_DEFAULT_VALUE,
    color: 'bg',
    background: 'fg',
  };
  return { element };
};

const createTable = (document: DesignDocument): CreatedElement => {
  const source = {
    text: ui.freeMode.elementsMore.tableSample,
    fontSize: TABLE_FONT_SIZE,
    width: TABLE_WIDTH,
    hasHeader: true,
  };
  const height = tableLayoutUtils.layoutTable(source).height;
  const element: TableElement = {
    ...place(document, TABLE_WIDTH, height),
    ...source,
    type: 'table',
    id: createId(),
    color: 'fg',
    lineColor: 'fg-3',
  };
  return { element };
};

const elementFactory = {
  createId,
  createText,
  createTextGroup,
  createImage,
  createImages,
  createBackgroundImage,
  createDimmer,
  createSticker,
  createIcon,
  createShape,
  createBrand,
  createQr,
  createTable,
  createFrame,
  createCollage,
};

export { elementFactory, type AddableBrand, type ShapePreset };
