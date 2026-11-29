import { FORMATS } from '../../content/formats';
import type { Format, Photo, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { coverUtils } from '../../templates/Cover/utils/coverUtils';
import { brandDrawUtils } from '../../utils/brandDrawUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import type { DesignDocument, DesignElement, TextElement } from '../types';

const FRAMES: Record<
  Format,
  {
    top: number;
    bottom: number;
    side: number;
    logo: number;
    wave: number;
    numberSize: number;
    numberTop: number;
    subtitleSize: number;
    photoGap: number;
  }
> = {
  post: {
    top: 72,
    bottom: 72,
    side: 80,
    logo: 50,
    wave: 48,
    numberSize: 760,
    numberTop: 120,
    subtitleSize: 34,
    photoGap: 56,
  },
  story: {
    top: 190,
    bottom: 250,
    side: 80,
    logo: 56,
    wave: 56,
    numberSize: 980,
    numberTop: 330,
    subtitleSize: 38,
    photoGap: 72,
  },
};

const NUMBER_RIGHT = -60;
const MAIN_PADDING_TOP = 56;
const FOOTER_MARGIN = 56;
const FOOTER_PADDING = 32;
const FOOTER_LINE = 2;
const EYEBROW_GAP = 32;
const SUBTITLE_GAP = 40;
const SUBTITLE_WIDTH = 820;
const WAVE_BARS = 14;

type CoverInput = {
  values: Values;
  format: Format;
  theme: Theme;
  photo: Photo | null;
};

const EYEBROW_STYLE = {
  font: 'body',
  fontSize: 22,
  fontWeight: 700,
  lineHeight: 1.2,
  letterSpacing: 0.14,
  uppercase: true,
} as const;

const createText = (fields: Omit<TextElement, 'type' | 'rotation' | 'opacity' | 'height' | 'align'>): TextElement => {
  const element: TextElement = { type: 'text', rotation: 0, opacity: 1, align: 'left', height: 0, ...fields };
  return { ...element, height: textLayoutUtils.layoutText(element).height };
};

const buildCoverDocument = ({ values, format, theme, photo }: CoverInput): DesignDocument => {
  const frame = FRAMES[format];
  const { width, height } = FORMATS[format];
  const contentWidth = width - frame.side * 2;
  const eyebrowHeight = EYEBROW_STYLE.fontSize * EYEBROW_STYLE.lineHeight;
  const elements: DesignElement[] = [];

  const number = values.number.trim();
  if (number && !photo) {
    const style = {
      text: number,
      font: 'display',
      fontSize: frame.numberSize,
      fontWeight: 800,
      lineHeight: 0.8,
      letterSpacing: -0.06,
      outline: true,
    } as const;
    const numberWidth = textLayoutUtils.measureNaturalWidth(style);
    elements.push(
      createText({
        ...style,
        id: 'cover-number',
        x: width - NUMBER_RIGHT - numberWidth,
        y: frame.numberTop,
        width: numberWidth,
        color: 'outline',
      }),
    );
  }

  const footerRowHeight = Math.max(eyebrowHeight, frame.wave);
  const footerRowTop = height - frame.bottom - footerRowHeight;
  const footerLineTop = footerRowTop - FOOTER_PADDING - FOOTER_LINE;
  const mainTop = frame.top + frame.logo;
  let cursor = footerLineTop - FOOTER_MARGIN;

  const mainTexts: DesignElement[] = [];

  if (values.subtitle.trim()) {
    const subtitle = createText({
      id: 'cover-subtitle',
      text: values.subtitle,
      font: 'body',
      fontSize: frame.subtitleSize,
      fontWeight: 500,
      lineHeight: 1.38,
      letterSpacing: 0,
      color: 'fg-2',
      x: frame.side,
      y: 0,
      width: SUBTITLE_WIDTH,
    });
    subtitle.y = cursor - subtitle.height;
    cursor = subtitle.y - SUBTITLE_GAP;
    mainTexts.unshift(subtitle);
  }

  const title = createText({
    id: 'cover-title',
    text: values.title,
    font: 'display',
    fontSize: coverUtils.getTitleSize(values.title, format),
    fontWeight: 800,
    lineHeight: 0.98,
    letterSpacing: -0.045,
    color: 'fg',
    x: frame.side,
    y: 0,
    width: contentWidth,
  });
  title.y = cursor - title.height;
  cursor = title.y;
  mainTexts.unshift(title);

  if (values.eyebrow.trim()) {
    const style = { ...EYEBROW_STYLE, text: values.eyebrow, marker: true };
    const eyebrow = createText({
      ...style,
      id: 'cover-eyebrow',
      color: 'fg',
      x: frame.side,
      y: cursor - EYEBROW_GAP - eyebrowHeight,
      width: textLayoutUtils.measureNaturalWidth(style),
    });
    cursor = eyebrow.y;
    mainTexts.unshift(eyebrow);
  }

  if (photo) {
    const photoTop = mainTop + MAIN_PADDING_TOP;
    elements.push({
      id: 'cover-photo',
      type: 'image',
      src: photo.url,
      focusY: photo.positionY,
      fit: 'cover',
      cornerRadius: 0,
      x: frame.side,
      y: photoTop,
      width: contentWidth,
      height: Math.max(cursor - frame.photoGap - photoTop, 1),
      rotation: 0,
      opacity: 1,
    });
  }

  const instagramStyle = { ...EYEBROW_STYLE, text: ui.instagram };
  const instagramWidth = textLayoutUtils.measureNaturalWidth(instagramStyle);

  elements.push(
    {
      id: 'cover-logo',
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
    createText({
      ...instagramStyle,
      id: 'cover-instagram',
      color: 'fg-2',
      x: width - frame.side - instagramWidth,
      y: frame.top + (frame.logo - eyebrowHeight) / 2,
      width: instagramWidth,
    }),
    ...mainTexts,
  );

  const waveWidth = brandDrawUtils.getSoundWaveWidth(WAVE_BARS);
  const footerStyle = { ...EYEBROW_STYLE, text: values.footer };

  elements.push({
    id: 'cover-footer-line',
    type: 'shape',
    shape: 'rect',
    fill: 'line',
    stroke: null,
    strokeWidth: 0,
    cornerRadius: 0,
    x: frame.side,
    y: footerLineTop,
    width: contentWidth,
    height: FOOTER_LINE,
    rotation: 0,
    opacity: 1,
  });

  if (values.footer.trim()) {
    elements.push(
      createText({
        ...footerStyle,
        id: 'cover-footer-text',
        color: 'fg',
        x: frame.side,
        y: footerRowTop + (footerRowHeight - eyebrowHeight) / 2,
        width: textLayoutUtils.measureNaturalWidth(footerStyle),
      }),
    );
  }

  elements.push({
    id: 'cover-wave',
    type: 'brand',
    brand: 'soundWave',
    bars: WAVE_BARS,
    color: 'wave',
    x: width - frame.side - waveWidth,
    y: footerRowTop + (footerRowHeight - frame.wave) / 2,
    width: waveWidth,
    height: frame.wave,
    rotation: 0,
    opacity: 1,
  });

  return {
    format,
    theme,
    background: 'bg',
    elements: elements.map((element) => ({ ...element, fromTemplate: true })),
  };
};

const TEXT_KEYS: Record<string, keyof Values> = {
  'cover-eyebrow': 'eyebrow',
  'cover-title': 'title',
  'cover-subtitle': 'subtitle',
  'cover-number': 'number',
  'cover-footer-text': 'footer',
};

type RebuildInput = {
  current: DesignDocument;
  values: Values;
  format: Format;
  photo: Photo | null;
  mode: 'reset' | 'reformat';
};

const getTemplateValues = (current: DesignDocument, values: Values) => {
  const nextValues = { ...values };
  current.elements.forEach((element) => {
    const key = TEXT_KEYS[element.id];
    if (key && element.type === 'text' && element.fromTemplate) nextValues[key] = element.text;
  });
  return nextValues;
};

const keepStyle = (current: DesignElement, rebuilt: DesignElement): DesignElement => {
  const geometry = {
    x: rebuilt.x,
    y: rebuilt.y,
    width: rebuilt.width,
    height: rebuilt.height,
    rotation: rebuilt.rotation,
  };
  if (current.type === 'text' && rebuilt.type === 'text')
    return { ...current, ...geometry, fontSize: rebuilt.fontSize };
  return { ...current, ...geometry } as DesignElement;
};

const insertMissing = (elements: DesignElement[], built: DesignElement[]) => {
  const result = [...elements];
  built.forEach((element, builtIndex) => {
    if (result.some((item) => item.id === element.id)) return;
    const previousIds = built.slice(0, builtIndex).map((item) => item.id);
    const anchorIndex = result.reduce((found, item, index) => (previousIds.includes(item.id) ? index : found), -1);
    result.splice(anchorIndex + 1, 0, element);
  });
  return result;
};

const rebuildCoverDocument = ({ current, values, format, photo, mode }: RebuildInput): DesignDocument => {
  const nextValues = mode === 'reset' ? values : getTemplateValues(current, values);
  const built = buildCoverDocument({ values: nextValues, format, theme: current.theme, photo });
  const builtById = new Map(built.elements.map((element) => [element.id, element]));
  const heightRatio = FORMATS[format].height / FORMATS[current.format].height;

  const merged = current.elements.flatMap((element): DesignElement[] => {
    if (element.fromTemplate) {
      const rebuilt = builtById.get(element.id);
      if (!rebuilt) return [];
      return [mode === 'reset' ? rebuilt : keepStyle(element, rebuilt)];
    }
    if (heightRatio === 1) return [element];
    const centerY = element.y + element.height / 2;
    return [{ ...element, y: centerY * heightRatio - element.height / 2 }];
  });

  const hasTemplate = current.elements.some((element) => element.fromTemplate);
  const elements = mode === 'reset' || !hasTemplate ? insertMissing(merged, built.elements) : merged;

  return { ...built, background: current.background, elements };
};

export { buildCoverDocument, rebuildCoverDocument };
