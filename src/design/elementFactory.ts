import { FORMATS } from '../content/formats';
import { ui } from '../content/ui';
import { brandDrawUtils } from '../utils/brandDrawUtils';
import { textLayoutUtils } from '../utils/textLayoutUtils';
import type {
  BrandElement,
  BrandKind,
  DesignDocument,
  DesignElement,
  ImageElement,
  ShapeElement,
  TextElement,
} from './types';

const STORY_SAFE_TOP = 190;
const STORY_SAFE_BOTTOM = 250;
const CASCADE_STEP = 24;
const CASCADE_LIMIT = 12;
const IMAGE_MAX_SIDE = 600;
const MIC_HEIGHT = 200;
const LOGO_HEIGHT = 80;
const WAVE_HEIGHT = 80;
const WAVE_BARS = 14;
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

type ElementGeometry = Pick<TextElement, 'x' | 'y' | 'width' | 'height' | 'rotation' | 'opacity'>;

const createId = () => {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return `el-${crypto.randomUUID()}`;
  return `el-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
};

const getSafeCenter = (document: DesignDocument) => {
  const { width, height } = FORMATS[document.format];
  if (document.format === 'story') {
    return { x: width / 2, y: STORY_SAFE_TOP + (height - STORY_SAFE_TOP - STORY_SAFE_BOTTOM) / 2 };
  }
  return { x: width / 2, y: height / 2 };
};

const place = (document: DesignDocument, width: number, height: number): ElementGeometry => {
  const center = getSafeCenter(document);
  const baseX = Math.round(center.x - width / 2);
  const baseY = Math.round(center.y - height / 2);
  let step = 0;
  const isTaken = (offset: number) => {
    const centerX = center.x + offset;
    const centerY = center.y + offset;
    return document.elements.some((element) => {
      return (
        Math.abs(element.x + element.width / 2 - centerX) < 2 && Math.abs(element.y + element.height / 2 - centerY) < 2
      );
    });
  };
  while (step < CASCADE_LIMIT && isTaken(step * CASCADE_STEP)) step += 1;
  return {
    x: baseX + step * CASCADE_STEP,
    y: baseY + step * CASCADE_STEP,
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

const createImage = (src: string, naturalWidth: number, naturalHeight: number, document: DesignDocument) => {
  const ratio = naturalWidth / Math.max(naturalHeight, 1);
  const width = ratio >= 1 ? IMAGE_MAX_SIDE : Math.round(IMAGE_MAX_SIDE * ratio);
  const height = ratio >= 1 ? Math.round(IMAGE_MAX_SIDE / ratio) : IMAGE_MAX_SIDE;
  const element: ImageElement = {
    ...place(document, width, height),
    type: 'image',
    id: createId(),
    src,
    focusY: 50,
    fit: 'cover',
    cornerRadius: 0,
  };
  return { element };
};

const SHAPE_PRESETS: Record<
  ShapePreset,
  Pick<ShapeElement, 'shape' | 'fill' | 'stroke' | 'strokeWidth' | 'cornerRadius' | 'width' | 'height' | 'rotation'> & {
    isBackdrop?: boolean;
  }
> = {
  rect: {
    shape: 'rect',
    fill: 'line',
    stroke: null,
    strokeWidth: 4,
    cornerRadius: 32,
    width: 480,
    height: 320,
    rotation: 0,
  },
  ellipse: {
    shape: 'ellipse',
    fill: 'line',
    stroke: null,
    strokeWidth: 4,
    cornerRadius: 0,
    width: 360,
    height: 360,
    rotation: 0,
  },
  line: {
    shape: 'line',
    fill: null,
    stroke: 'fg',
    strokeWidth: 4,
    cornerRadius: 0,
    width: 600,
    height: 4,
    rotation: 0,
  },
  muteLine: {
    shape: 'rect',
    fill: 'lime',
    stroke: null,
    strokeWidth: 4,
    cornerRadius: 0,
    width: 420,
    height: 12,
    rotation: -4,
  },
  plate: {
    shape: 'rect',
    fill: 'lime',
    stroke: null,
    strokeWidth: 4,
    cornerRadius: 0,
    width: 440,
    height: 130,
    rotation: 0,
    isBackdrop: true,
  },
  disc: {
    shape: 'ellipse',
    fill: 'lime',
    stroke: null,
    strokeWidth: 4,
    cornerRadius: 0,
    width: 560,
    height: 560,
    rotation: 0,
    isBackdrop: true,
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

const createBrand = (kind: Exclude<BrandKind, 'arrow'>, document: DesignDocument): CreatedElement => {
  const base = { type: 'brand', id: createId() } as const;
  if (kind === 'logo') {
    const width = brandDrawUtils.getLogoWidth(LOGO_HEIGHT);
    const element: BrandElement = { ...base, ...place(document, width, LOGO_HEIGHT), brand: 'logo', color: 'fg' };
    return { element };
  }
  if (kind === 'mic') {
    const width = brandDrawUtils.getMicWidth(MIC_HEIGHT);
    const element: BrandElement = { ...base, ...place(document, width, MIC_HEIGHT), brand: 'mic', color: 'fg' };
    return { element };
  }
  const width = brandDrawUtils.getSoundWaveWidth(WAVE_BARS, WAVE_HEIGHT / WAVE_BASE_HEIGHT);
  const element: BrandElement = {
    ...base,
    ...place(document, width, WAVE_HEIGHT),
    brand: 'soundWave',
    bars: WAVE_BARS,
    color: 'wave',
  };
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
