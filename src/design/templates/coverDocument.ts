import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { coverUtils } from '../../templates/Cover/utils/coverUtils';
import type { DesignDocument, DesignElement } from '../types';
import { templateParts } from './templateParts';
import type { TemplateInput } from './templateTypes';

const COVER: Record<Format, { numberSize: number; numberTop: number; subtitleSize: number; photoGap: number }> = {
  post: { numberSize: 760, numberTop: 120, subtitleSize: 34, photoGap: 56 },
  story: { numberSize: 980, numberTop: 330, subtitleSize: 38, photoGap: 72 },
};

const NUMBER_RIGHT = -60;
const EYEBROW_GAP = 32;
const SUBTITLE_GAP = 40;
const SUBTITLE_WIDTH = 820;

const buildCoverDocument = ({ values, format, theme, photo }: TemplateInput): DesignDocument => {
  const frame = templateParts.FRAMES[format];
  const cover = COVER[format];
  const { width } = FORMATS[format];
  const contentWidth = width - frame.side * 2;
  const elements: DesignElement[] = [];

  const number = values.number.trim();
  if (number && !photo) {
    elements.push(
      templateParts.createOutlineNumber({
        id: 'cover-number',
        text: number,
        fontSize: cover.numberSize,
        right: NUMBER_RIGHT,
        top: cover.numberTop,
        format,
      }),
    );
  }

  const header = templateParts.buildHeader('cover', format);
  const footer = templateParts.buildFooter('cover', format, values.footer);
  let cursor = footer.top;
  const mainTexts: DesignElement[] = [];

  if (values.subtitle.trim()) {
    const subtitle = templateParts.createText({
      id: 'cover-subtitle',
      pretty: true,
      text: values.subtitle,
      font: 'body',
      fontSize: cover.subtitleSize,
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

  const title = templateParts.createText({
    id: 'cover-title',
    balance: true,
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
    const eyebrowTop = cursor - EYEBROW_GAP - templateParts.EYEBROW_HEIGHT;
    mainTexts.unshift(
      templateParts.createEyebrow({
        id: 'cover-eyebrow',
        text: values.eyebrow,
        x: frame.side,
        y: eyebrowTop,
        marker: true,
        color: 'fg',
      }),
    );
    cursor = eyebrowTop;
  }

  if (photo) {
    const photoTop = header.bottom + templateParts.MAIN_PADDING_TOP;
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
      height: Math.max(cursor - cover.photoGap - photoTop, 1),
      rotation: 0,
      opacity: 1,
    });
  }

  elements.push(...header.elements, ...mainTexts, ...footer.elements);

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
