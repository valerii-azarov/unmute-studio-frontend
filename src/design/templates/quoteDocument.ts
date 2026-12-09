import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { quoteUtils } from '../../templates/Quote/utils/quoteUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import type { DesignDocument, DesignElement } from '../types';
import { templateParts } from './templateParts';
import type { TemplateInput } from './templateTypes';

const QUOTE: Record<Format, { numberSize: number; numberBottom: number; ruleTop: number; ruleBottom: number }> = {
  post: { numberSize: 640, numberBottom: 130, ruleTop: 52, ruleBottom: 48 },
  story: { numberSize: 820, numberBottom: 320, ruleTop: 64, ruleBottom: 56 },
};

const NUMBER_RIGHT = -50;
const EYEBROW_GAP = 36;
const RULE_WIDTH = 96;
const RULE_HEIGHT = 8;
const TEXT_WIDTH = 900;
const AUTHOR_GAP = 44;
const AUTHOR_SIZE = 64;
const AUTHOR_ROTATION = -3;
const AUTHOR_PREFIX = '— ';

const buildQuoteDocument = ({ values, format, theme }: TemplateInput): DesignDocument => {
  const frame = templateParts.FRAMES[format];
  const quote = QUOTE[format];
  const { width } = FORMATS[format];
  const contentWidth = width - frame.side * 2;
  const elements: DesignElement[] = [];

  const number = values.number.trim();
  if (number) {
    elements.push(
      templateParts.createOutlineNumber({
        id: 'quote-number',
        text: number,
        fontSize: quote.numberSize,
        right: NUMBER_RIGHT,
        bottom: quote.numberBottom,
        format,
      }),
    );
  }

  const header = templateParts.buildHeader('quote', format);
  const footer = templateParts.buildFooter('quote', format, values.footer);
  const stack: { element: DesignElement; before: number }[] = [];

  const eyebrowText = quoteUtils.getEyebrow(values);
  if (eyebrowText) {
    stack.push({
      element: templateParts.createEyebrow({
        id: 'quote-eyebrow',
        text: eyebrowText,
        x: frame.side,
        y: 0,
        marker: true,
        color: 'fg',
      }),
      before: 0,
    });
  }

  if (values.title.trim()) {
    const title = templateParts.createText({
      id: 'quote-title',
      balance: true,
      text: values.title,
      font: 'display',
      fontSize: quoteUtils.getTitleSize(values.title, format),
      fontWeight: 800,
      lineHeight: 1.02,
      letterSpacing: -0.045,
      color: 'fg',
      x: frame.side,
      y: 0,
      width: contentWidth,
    });
    stack.push({ element: title, before: eyebrowText ? EYEBROW_GAP : 0 });
  }

  const isEyebrowLast = Boolean(eyebrowText) && !values.title.trim();
  stack.push({
    element: templateParts.createRect({
      id: 'quote-rule',
      x: frame.side,
      y: 0,
      width: RULE_WIDTH,
      height: RULE_HEIGHT,
      fill: 'lime',
    }),
    before: quote.ruleTop + (isEyebrowLast ? EYEBROW_GAP : 0),
  });

  const text = templateParts.createText({
    id: 'quote-text',
    pretty: true,
    text: values.text,
    font: 'body',
    fontSize: quoteUtils.getTextSize(values.text, format),
    fontWeight: 500,
    lineHeight: 1.45,
    letterSpacing: 0,
    color: 'fg',
    x: frame.side,
    y: 0,
    width: TEXT_WIDTH,
  });
  stack.push({ element: text, before: quote.ruleBottom });

  const authorText = values.author.trim();
  let author: DesignElement | null = null;
  if (authorText) {
    const style = {
      text: `${AUTHOR_PREFIX}${authorText}`,
      font: 'script',
      fontSize: AUTHOR_SIZE,
      fontWeight: 400,
      lineHeight: 1,
      letterSpacing: 0,
    } as const;
    author = templateParts.createText({
      ...style,
      id: 'quote-author',
      color: 'fg-2',
      x: frame.side,
      y: 0,
      width: textLayoutUtils.measureNaturalWidth(style),
    });
    stack.push({ element: author, before: AUTHOR_GAP });
  }

  const contentTop = header.bottom + templateParts.MAIN_PADDING_TOP;
  const contentHeight = footer.top - contentTop;
  const stackHeight = stack.reduce((sum, item) => sum + item.before + item.element.height, 0);
  let cursor = contentTop + (contentHeight - stackHeight) / 2;
  stack.forEach((item) => {
    cursor += item.before;
    item.element.y = cursor;
    cursor += item.element.height;
  });

  if (author) {
    const angle = (AUTHOR_ROTATION * Math.PI) / 180;
    const halfWidth = author.width / 2;
    const pivotY = author.y + author.height / 2;
    const centerX = author.x + halfWidth * Math.cos(angle);
    const centerY = pivotY + halfWidth * Math.sin(angle);
    author.x = centerX - halfWidth;
    author.y = centerY - author.height / 2;
    author.rotation = AUTHOR_ROTATION;
  }

  elements.push(...header.elements, ...stack.map((item) => item.element), ...footer.elements);

  return { template: 'quote', format, theme, background: 'bg', elements: templateParts.markTemplate(elements) };
};

const QUOTE_TEXT_KEYS: Record<string, string> = {
  'quote-number': 'number',
  'quote-title': 'title',
  'quote-text': 'text',
  'quote-footer-text': 'footer',
};

export { buildQuoteDocument, QUOTE_TEXT_KEYS };
