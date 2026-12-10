import { FORMATS } from '../../content/formats';
import type { Format, Values } from '../../content/types';
import { quoteUtils } from '../../templates/Quote/utils/quoteUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import type { Frame } from '../frameConstants';
import type { DesignDocument, DesignElement, TextElement } from '../types';
import { templateParts } from './templateParts';
import type { TemplateInput } from './templateTypes';

type QuoteSizes = {
  numberSize: number;
  numberBottom: number;
  ruleTop: number;
  ruleBottom: number;
};

const QUOTE: Record<Format, QuoteSizes> = {
  post: { numberSize: 640, numberBottom: 130, ruleTop: 52, ruleBottom: 48 },
  square: { numberSize: 520, numberBottom: 100, ruleTop: 40, ruleBottom: 36 },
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

type QuoteLayout = {
  format: Format;
  frame: Frame;
  sizes: QuoteSizes;
  contentWidth: number;
};

type StackItem = {
  element: DesignElement;
  before: number;
};

const createNumber = (number: string, { format, sizes }: QuoteLayout) => {
  return templateParts.createOutlineNumber({
    id: 'quote-number',
    text: number,
    fontSize: sizes.numberSize,
    right: NUMBER_RIGHT,
    bottom: sizes.numberBottom,
    format,
  });
};

const createTitle = (text: string, { format, frame, contentWidth }: QuoteLayout) => {
  return templateParts.createText({
    id: 'quote-title',
    balance: true,
    text,
    font: 'display',
    fontSize: quoteUtils.getTitleSize(text, format),
    fontWeight: 800,
    lineHeight: 1.02,
    letterSpacing: -0.045,
    color: 'fg',
    x: frame.side,
    y: 0,
    width: contentWidth,
  });
};

const createText = (text: string, { format, frame }: QuoteLayout) => {
  return templateParts.createText({
    id: 'quote-text',
    pretty: true,
    text,
    font: 'body',
    fontSize: quoteUtils.getTextSize(text, format),
    fontWeight: 500,
    lineHeight: 1.45,
    letterSpacing: 0,
    color: 'fg',
    x: frame.side,
    y: 0,
    width: TEXT_WIDTH,
  });
};

const createAuthor = (name: string, { frame }: QuoteLayout) => {
  const style = {
    text: `${AUTHOR_PREFIX}${name}`,
    font: 'script',
    fontSize: AUTHOR_SIZE,
    fontWeight: 400,
    lineHeight: 1,
    letterSpacing: 0,
  } as const;
  return templateParts.createText({
    ...style,
    id: 'quote-author',
    color: 'fg-2',
    x: frame.side,
    y: 0,
    width: textLayoutUtils.measureNaturalWidth(style),
  });
};

const createStack = (values: Values, layout: QuoteLayout) => {
  const eyebrowText = quoteUtils.getEyebrow(values);
  const hasTitle = Boolean(values.title.trim());
  const authorName = values.author.trim();
  const stack: StackItem[] = [];

  if (eyebrowText) {
    const eyebrow = templateParts.createEyebrow({
      id: 'quote-eyebrow',
      text: eyebrowText,
      x: layout.frame.side,
      y: 0,
      marker: true,
      color: 'fg',
    });
    stack.push({ element: eyebrow, before: 0 });
  }
  if (hasTitle) stack.push({ element: createTitle(values.title, layout), before: eyebrowText ? EYEBROW_GAP : 0 });

  const rule = templateParts.createRect({
    id: 'quote-rule',
    x: layout.frame.side,
    y: 0,
    width: RULE_WIDTH,
    height: RULE_HEIGHT,
    fill: 'lime',
  });
  const isEyebrowLast = Boolean(eyebrowText) && !hasTitle;
  stack.push({ element: rule, before: layout.sizes.ruleTop + (isEyebrowLast ? EYEBROW_GAP : 0) });
  stack.push({ element: createText(values.text, layout), before: layout.sizes.ruleBottom });

  const author = authorName ? createAuthor(authorName, layout) : null;
  if (author) stack.push({ element: author, before: AUTHOR_GAP });

  return { stack, author };
};

const placeCentered = (stack: StackItem[], top: number, bottom: number) => {
  const stackHeight = stack.reduce((sum, item) => sum + item.before + item.element.height, 0);
  let cursor = top + (bottom - top - stackHeight) / 2;

  stack.forEach((item) => {
    cursor += item.before;
    item.element.y = cursor;
    cursor += item.element.height;
  });
};

const tiltAuthor = (author: TextElement) => {
  const angle = (AUTHOR_ROTATION * Math.PI) / 180;
  const halfWidth = author.width / 2;
  const pivotY = author.y + author.height / 2;
  const centerX = author.x + halfWidth * Math.cos(angle);
  const centerY = pivotY + halfWidth * Math.sin(angle);
  author.x = centerX - halfWidth;
  author.y = centerY - author.height / 2;
  author.rotation = AUTHOR_ROTATION;
};

const buildQuoteDocument = ({ values, format, theme }: TemplateInput): DesignDocument => {
  const frame = templateParts.FRAMES[format];
  const layout: QuoteLayout = {
    format,
    frame,
    sizes: QUOTE[format],
    contentWidth: FORMATS[format].width - frame.side * 2,
  };
  const number = values.number.trim();
  const header = templateParts.buildHeader('quote', format);
  const footer = templateParts.buildFooter('quote', format, values.footer);
  const { stack, author } = createStack(values, layout);

  placeCentered(stack, header.bottom + templateParts.MAIN_PADDING_TOP, footer.top);
  if (author) tiltAuthor(author);

  const elements: DesignElement[] = [
    ...(number ? [createNumber(number, layout)] : []),
    ...header.elements,
    ...stack.map((item) => item.element),
    ...footer.elements,
  ];

  return { template: 'quote', format, theme, background: 'bg', elements: templateParts.markTemplate(elements) };
};

const QUOTE_TEXT_KEYS: Record<string, string> = {
  'quote-number': 'number',
  'quote-title': 'title',
  'quote-text': 'text',
  'quote-footer-text': 'footer',
};

export { buildQuoteDocument, QUOTE_TEXT_KEYS };
