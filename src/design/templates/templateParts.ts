import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { ui } from '../../content/ui';
import { brandDrawUtils } from '../../utils/brandDrawUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import { BRAND_WAVE_BARS, FRAMES } from '../frameConstants';
import type { BrandElement, ColorToken, DesignElement, ShapeElement, TextElement } from '../types';

const MAIN_PADDING_TOP = 56;
const FOOTER_MARGIN = 56;
const FOOTER_PADDING = 32;
const FOOTER_LINE = 2;

const EYEBROW_STYLE = {
  font: 'body',
  fontSize: 22,
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: 0.14,
  uppercase: true,
} as const;

const EYEBROW_HEIGHT = EYEBROW_STYLE.fontSize * EYEBROW_STYLE.lineHeight;

type TextFields = Omit<TextElement, 'type' | 'rotation' | 'opacity' | 'height' | 'align'> &
  Partial<Pick<TextElement, 'align' | 'rotation'>>;

const createText = (fields: TextFields): TextElement => {
  const element: TextElement = { type: 'text', rotation: 0, opacity: 1, align: 'left', height: 0, ...fields };
  return { ...element, height: textLayoutUtils.layoutText(element).height };
};

type RectOptions = Pick<ShapeElement, 'id' | 'x' | 'y' | 'width' | 'height'> & {
  fill: ColorToken;
};

const createRect = ({ id, x, y, width, height, fill }: RectOptions): ShapeElement => {
  return {
    id,
    type: 'shape',
    shape: 'rect',
    fill,
    stroke: null,
    strokeWidth: 0,
    cornerRadius: 0,
    x,
    y,
    width,
    height,
    rotation: 0,
    opacity: 1,
  };
};

type EyebrowOptions = Pick<TextElement, 'id' | 'text' | 'x' | 'y' | 'marker' | 'color'>;

type BrandFields<Element extends BrandElement = BrandElement> = Element extends BrandElement
  ? Omit<Element, 'type' | 'rotation' | 'opacity'>
  : never;

const createBrand = (fields: BrandFields): BrandElement => ({ ...fields, type: 'brand', rotation: 0, opacity: 1 });

const createEyebrow = ({ id, text, x, y, marker, color }: EyebrowOptions) => {
  const style = { ...EYEBROW_STYLE, text, marker };
  return createText({ ...style, id, color, x, y, width: textLayoutUtils.measureNaturalWidth(style) });
};

type OutlineNumberOptions = {
  id: string;
  text: string;
  fontSize: number;
  right: number;
  top?: number;
  bottom?: number;
  format: Format;
};

const createOutlineNumber = ({ id, text, fontSize, right, top, bottom, format }: OutlineNumberOptions) => {
  const { width, height } = FORMATS[format];
  const style = {
    text,
    font: 'display',
    fontSize,
    fontWeight: 800,
    lineHeight: 0.8,
    letterSpacing: -0.06,
    outline: true,
  } as const;
  const numberWidth = textLayoutUtils.measureNaturalWidth(style);
  const boxHeight = fontSize * style.lineHeight;
  const y = top ?? height - (bottom ?? 0) - boxHeight;
  return createText({ ...style, id, x: width - right - numberWidth, y, width: numberWidth, color: 'outline' });
};

const buildHeader = (prefix: string, format: Format) => {
  const frame = FRAMES[format];
  const { width } = FORMATS[format];
  const instagram = createEyebrow({
    id: `${prefix}-instagram`,
    text: ui.instagram,
    x: 0,
    y: 0,
    marker: false,
    color: 'fg-2',
  });
  instagram.x = width - frame.side - instagram.width;
  instagram.y = frame.top + (frame.logo - EYEBROW_HEIGHT) / 2;
  const logo = createBrand({
    id: `${prefix}-logo`,
    brand: 'logo',
    color: 'fg',
    x: frame.side,
    y: frame.top,
    width: brandDrawUtils.getLogoWidth(frame.logo),
    height: frame.logo,
  });
  const elements: DesignElement[] = [logo, instagram];
  return { elements, bottom: frame.top + frame.logo };
};

const buildFooter = (prefix: string, format: Format, text: string) => {
  const frame = FRAMES[format];
  const { width, height } = FORMATS[format];
  const contentWidth = width - frame.side * 2;
  const rowHeight = Math.max(EYEBROW_HEIGHT, frame.wave);
  const rowTop = height - frame.bottom - rowHeight;
  const lineTop = rowTop - FOOTER_PADDING - FOOTER_LINE;
  const waveWidth = brandDrawUtils.getSoundWaveWidth(BRAND_WAVE_BARS);

  const elements: DesignElement[] = [
    createRect({
      id: `${prefix}-footer-line`,
      x: frame.side,
      y: lineTop,
      width: contentWidth,
      height: FOOTER_LINE,
      fill: 'line',
    }),
  ];
  if (text.trim()) {
    elements.push(
      createEyebrow({
        id: `${prefix}-footer-text`,
        text,
        x: frame.side,
        y: rowTop + (rowHeight - EYEBROW_HEIGHT) / 2,
        marker: false,
        color: 'fg',
      }),
    );
  }
  elements.push(
    createBrand({
      id: `${prefix}-wave`,
      brand: 'soundWave',
      bars: BRAND_WAVE_BARS,
      color: 'wave',
      x: width - frame.side - waveWidth,
      y: rowTop + (rowHeight - frame.wave) / 2,
      width: waveWidth,
      height: frame.wave,
    }),
  );
  return { elements, top: lineTop - FOOTER_MARGIN };
};

const placeAbove = (element: DesignElement, bottom: number) => {
  element.y = bottom - element.height;
  return element.y;
};

type EyebrowAboveOptions = Pick<TextElement, 'id' | 'text' | 'x'> & {
  bottom: number;
};

const createEyebrowAbove = ({ id, text, x, bottom }: EyebrowAboveOptions) => {
  return createEyebrow({ id, text, x, y: bottom - EYEBROW_HEIGHT, marker: true, color: 'fg' });
};

const markTemplate = (elements: DesignElement[]) => {
  return elements.map((element) => ({ ...element, fromTemplate: true }));
};

const templateParts = {
  FRAMES,
  MAIN_PADDING_TOP,
  EYEBROW_STYLE,
  EYEBROW_HEIGHT,
  createText,
  createRect,
  createBrand,
  createEyebrow,
  createOutlineNumber,
  buildHeader,
  buildFooter,
  placeAbove,
  createEyebrowAbove,
  markTemplate,
};

export { templateParts };
