import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { ui } from '../../content/ui';
import { brandDrawUtils } from '../../utils/brandDrawUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import type { ColorToken, DesignElement, ShapeElement, TextElement } from '../types';

const FRAMES: Record<Format, { top: number; bottom: number; side: number; logo: number; wave: number }> = {
  post: { top: 72, bottom: 72, side: 80, logo: 50, wave: 48 },
  story: { top: 190, bottom: 250, side: 80, logo: 56, wave: 56 },
};

const MAIN_PADDING_TOP = 56;
const FOOTER_MARGIN = 56;
const FOOTER_PADDING = 32;
const FOOTER_LINE = 2;
const WAVE_BARS = 14;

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

const createRect = (
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: ColorToken,
): ShapeElement => {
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

const createEyebrow = (id: string, text: string, x: number, y: number, marker: boolean, color: ColorToken) => {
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
  const instagram = createEyebrow(`${prefix}-instagram`, ui.instagram, 0, 0, false, 'fg-2');
  instagram.x = width - frame.side - instagram.width;
  instagram.y = frame.top + (frame.logo - EYEBROW_HEIGHT) / 2;
  const elements: DesignElement[] = [
    {
      id: `${prefix}-logo`,
      type: 'brand',
      brand: 'logo',
      color: 'fg',
      x: frame.side,
      y: frame.top,
      width: brandDrawUtils.getLogoWidth(frame.logo),
      height: frame.logo,
      rotation: 0,
      opacity: 1,
    },
    instagram,
  ];
  return { elements, bottom: frame.top + frame.logo };
};

const buildFooter = (prefix: string, format: Format, text: string) => {
  const frame = FRAMES[format];
  const { width, height } = FORMATS[format];
  const contentWidth = width - frame.side * 2;
  const rowHeight = Math.max(EYEBROW_HEIGHT, frame.wave);
  const rowTop = height - frame.bottom - rowHeight;
  const lineTop = rowTop - FOOTER_PADDING - FOOTER_LINE;
  const waveWidth = brandDrawUtils.getSoundWaveWidth(WAVE_BARS);

  const elements: DesignElement[] = [
    createRect(`${prefix}-footer-line`, frame.side, lineTop, contentWidth, FOOTER_LINE, 'line'),
  ];
  if (text.trim()) {
    elements.push(
      createEyebrow(`${prefix}-footer-text`, text, frame.side, rowTop + (rowHeight - EYEBROW_HEIGHT) / 2, false, 'fg'),
    );
  }
  elements.push({
    id: `${prefix}-wave`,
    type: 'brand',
    brand: 'soundWave',
    bars: WAVE_BARS,
    color: 'wave',
    x: width - frame.side - waveWidth,
    y: rowTop + (rowHeight - frame.wave) / 2,
    width: waveWidth,
    height: frame.wave,
    rotation: 0,
    opacity: 1,
  });
  return { elements, top: lineTop - FOOTER_MARGIN };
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
  createEyebrow,
  createOutlineNumber,
  buildHeader,
  buildFooter,
  markTemplate,
};

export { templateParts };
