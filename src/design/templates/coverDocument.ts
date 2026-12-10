import { FORMATS } from '../../content/formats';
import type { Format, Photo, Values } from '../../content/types';
import { coverUtils } from '../../templates/Cover/utils/coverUtils';
import type { Frame } from '../frameConstants';
import type { DesignDocument, DesignElement, ImageElement } from '../types';
import { templateParts } from './templateParts';
import type { TemplateInput } from './templateTypes';

type CoverSizes = {
  numberSize: number;
  numberTop: number;
  subtitleSize: number;
  photoGap: number;
};

const COVER: Record<Format, CoverSizes> = {
  post: { numberSize: 760, numberTop: 120, subtitleSize: 34, photoGap: 56 },
  square: { numberSize: 560, numberTop: 100, subtitleSize: 30, photoGap: 44 },
  story: { numberSize: 980, numberTop: 330, subtitleSize: 38, photoGap: 72 },
};

const NUMBER_RIGHT = -60;
const EYEBROW_GAP = 32;
const SUBTITLE_GAP = 40;
const SUBTITLE_WIDTH = 820;

type CoverLayout = {
  format: Format;
  frame: Frame;
  sizes: CoverSizes;
  contentWidth: number;
};

const createNumber = (number: string, { format, sizes }: CoverLayout) => {
  return templateParts.createOutlineNumber({
    id: 'cover-number',
    text: number,
    fontSize: sizes.numberSize,
    right: NUMBER_RIGHT,
    top: sizes.numberTop,
    format,
  });
};

const createSubtitle = (text: string, { frame, sizes }: CoverLayout) => {
  return templateParts.createText({
    id: 'cover-subtitle',
    pretty: true,
    text,
    font: 'body',
    fontSize: sizes.subtitleSize,
    fontWeight: 500,
    lineHeight: 1.38,
    letterSpacing: 0,
    color: 'fg-2',
    x: frame.side,
    y: 0,
    width: SUBTITLE_WIDTH,
  });
};

const createTitle = (text: string, { format, frame, contentWidth }: CoverLayout) => {
  return templateParts.createText({
    id: 'cover-title',
    balance: true,
    text,
    font: 'display',
    fontSize: coverUtils.getTitleSize(text, format),
    fontWeight: 800,
    lineHeight: 0.98,
    letterSpacing: -0.045,
    color: 'fg',
    x: frame.side,
    y: 0,
    width: contentWidth,
  });
};

const stackTexts = (values: Values, layout: CoverLayout, bottom: number) => {
  const texts: DesignElement[] = [];
  let cursor = bottom;

  if (values.subtitle.trim()) {
    const subtitle = createSubtitle(values.subtitle, layout);
    cursor = templateParts.placeAbove(subtitle, cursor) - SUBTITLE_GAP;
    texts.unshift(subtitle);
  }

  const title = createTitle(values.title, layout);
  cursor = templateParts.placeAbove(title, cursor);
  texts.unshift(title);

  if (values.eyebrow.trim()) {
    const eyebrow = templateParts.createEyebrowAbove({
      id: 'cover-eyebrow',
      text: values.eyebrow,
      x: layout.frame.side,
      bottom: cursor - EYEBROW_GAP,
    });
    cursor = eyebrow.y;
    texts.unshift(eyebrow);
  }

  return { texts, top: cursor };
};

const createPhoto = (photo: Photo, { frame, contentWidth }: CoverLayout, top: number, bottom: number): ImageElement => {
  return {
    id: 'cover-photo',
    type: 'image',
    src: photo.url,
    focusY: photo.positionY,
    fit: 'cover',
    cornerRadius: 0,
    isFrame: true,
    x: frame.side,
    y: top,
    width: contentWidth,
    height: Math.max(bottom - top, 1),
    rotation: 0,
    opacity: 1,
  };
};

const buildCoverDocument = ({ values, format, theme, photo }: TemplateInput): DesignDocument => {
  const frame = templateParts.FRAMES[format];
  const layout: CoverLayout = {
    format,
    frame,
    sizes: COVER[format],
    contentWidth: FORMATS[format].width - frame.side * 2,
  };
  const header = templateParts.buildHeader('cover', format);
  const footer = templateParts.buildFooter('cover', format, values.footer);
  const { texts, top } = stackTexts(values, layout, footer.top);
  const number = values.number.trim();
  const elements: DesignElement[] = [];

  if (number && !photo) elements.push(createNumber(number, layout));
  if (photo) {
    const photoTop = header.bottom + templateParts.MAIN_PADDING_TOP;
    elements.push(createPhoto(photo, layout, photoTop, top - layout.sizes.photoGap));
  }
  elements.push(...header.elements, ...texts, ...footer.elements);

  return { template: 'cover', format, theme, background: 'bg', elements: templateParts.markTemplate(elements) };
};

const COVER_TEXT_KEYS: Record<string, string> = {
  'cover-eyebrow': 'eyebrow',
  'cover-title': 'title',
  'cover-subtitle': 'subtitle',
  'cover-number': 'number',
  'cover-footer-text': 'footer',
};

export { buildCoverDocument, COVER_TEXT_KEYS };
