import { FORMATS } from '../../content/formats';
import type { Format, Values } from '../../content/types';
import { eventUtils, type EventRow } from '../../templates/Event/utils/eventUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import type { Frame } from '../frameConstants';
import type { DesignDocument, DesignElement, TextElement } from '../types';
import { templateParts } from './templateParts';
import type { TemplateInput } from './templateTypes';

type EventSizes = {
  numberSize: number;
  numberTop: number;
  infoTop: number;
  rowPadding: number;
  valueSize: number;
  descriptionTop: number;
  descriptionSize: number;
  ctaTop: number;
  ctaPaddingY: number;
  ctaPaddingX: number;
  ctaSize: number;
};

const EVENT: Record<Format, EventSizes> = {
  post: {
    numberSize: 700,
    numberTop: 110,
    infoTop: 52,
    rowPadding: 22,
    valueSize: 40,
    descriptionTop: 40,
    descriptionSize: 32,
    ctaTop: 52,
    ctaPaddingY: 34,
    ctaPaddingX: 40,
    ctaSize: 40,
  },
  square: {
    numberSize: 560,
    numberTop: 90,
    infoTop: 36,
    rowPadding: 16,
    valueSize: 36,
    descriptionTop: 28,
    descriptionSize: 28,
    ctaTop: 36,
    ctaPaddingY: 26,
    ctaPaddingX: 34,
    ctaSize: 36,
  },
  story: {
    numberSize: 900,
    numberTop: 300,
    infoTop: 72,
    rowPadding: 30,
    valueSize: 44,
    descriptionTop: 52,
    descriptionSize: 36,
    ctaTop: 64,
    ctaPaddingY: 44,
    ctaPaddingX: 48,
    ctaSize: 44,
  },
};

const NUMBER_RIGHT = -40;
const EYEBROW_GAP = 32;
const LINE = 2;
const LABEL_COLUMN = 190;
const COLUMN_GAP = 24;
const DESCRIPTION_WIDTH = 880;
const ARROW_SIZE = 52;
const CTA_GAP = 32;

const LABEL_STYLE = {
  font: 'body',
  fontSize: 20,
  fontWeight: 700,
  lineHeight: 1.4,
  letterSpacing: 0.14,
  uppercase: true,
} as const;

type EventLayout = {
  format: Format;
  frame: Frame;
  sizes: EventSizes;
  contentWidth: number;
};

type Block = {
  elements: DesignElement[];
  top: number;
};

const getFirstBaseline = (element: TextElement) => textLayoutUtils.layoutText(element).lines[0]?.baseline ?? 0;

const createLine = (id: string, y: number, { frame, contentWidth }: EventLayout) => {
  return templateParts.createRect({ id, x: frame.side, y, width: contentWidth, height: LINE, fill: 'line' });
};

const createNumber = (day: string, { format, sizes }: EventLayout) => {
  return templateParts.createOutlineNumber({
    id: 'event-number',
    text: day,
    fontSize: sizes.numberSize,
    right: NUMBER_RIGHT,
    top: sizes.numberTop,
    format,
  });
};

const createCtaText = (text: string, { frame, sizes, contentWidth }: EventLayout) => {
  const maxWidth = contentWidth - sizes.ctaPaddingX * 2 - ARROW_SIZE - CTA_GAP;
  const style = {
    text,
    font: 'display',
    fontSize: sizes.ctaSize,
    fontWeight: 600,
    lineHeight: 1.1,
    letterSpacing: -0.03,
  } as const;
  return templateParts.createText({
    ...style,
    id: 'event-cta-text',
    color: 'on-lime',
    x: frame.side + sizes.ctaPaddingX,
    y: 0,
    width: Math.min(textLayoutUtils.measureNaturalWidth(style), maxWidth),
  });
};

const buildCta = (text: string, layout: EventLayout, bottom: number): Block => {
  const { frame, sizes, contentWidth } = layout;
  const ctaText = createCtaText(text, layout);
  const ctaHeight = Math.max(ctaText.height, ARROW_SIZE) + sizes.ctaPaddingY * 2;
  const ctaTop = bottom - ctaHeight;
  ctaText.y = ctaTop + (ctaHeight - ctaText.height) / 2;

  const plate = templateParts.createRect({
    id: 'event-cta',
    x: frame.side,
    y: ctaTop,
    width: contentWidth,
    height: ctaHeight,
    fill: 'lime',
  });
  const arrow = templateParts.createBrand({
    id: 'event-cta-arrow',
    brand: 'arrow',
    color: 'on-lime',
    x: frame.side + contentWidth - sizes.ctaPaddingX - ARROW_SIZE,
    y: ctaTop + (ctaHeight - ARROW_SIZE) / 2,
    width: ARROW_SIZE,
    height: ARROW_SIZE,
  });
  return { elements: [plate, ctaText, arrow], top: ctaTop };
};

const createDescription = (text: string, { frame, sizes }: EventLayout) => {
  return templateParts.createText({
    id: 'event-description',
    pretty: true,
    text,
    font: 'body',
    fontSize: sizes.descriptionSize,
    fontWeight: 500,
    lineHeight: 1.42,
    letterSpacing: 0,
    color: 'fg-2',
    x: frame.side,
    y: 0,
    width: DESCRIPTION_WIDTH,
  });
};

const createRowTexts = (row: EventRow, { frame, sizes, contentWidth }: EventLayout) => {
  const valueX = frame.side + LABEL_COLUMN + COLUMN_GAP;
  const label = templateParts.createText({
    ...LABEL_STYLE,
    id: `event-${row.key}-label`,
    text: row.label,
    color: 'fg-2',
    x: frame.side,
    y: 0,
    width: LABEL_COLUMN,
  });
  const value = templateParts.createText({
    id: `event-${row.key}-value`,
    text: row.value,
    font: 'display',
    fontSize: sizes.valueSize,
    fontWeight: 600,
    lineHeight: 1.15,
    letterSpacing: -0.03,
    color: 'fg',
    x: valueX,
    y: 0,
    width: frame.side + contentWidth - valueX,
  });
  return { label, value };
};

const buildRow = (row: EventRow, layout: EventLayout, bottom: number): Block => {
  const { label, value } = createRowTexts(row, layout);
  const labelBaseline = getFirstBaseline(label);
  const valueBaseline = getFirstBaseline(value);
  const baseline = Math.max(labelBaseline, valueBaseline);
  const labelOffset = baseline - labelBaseline;
  const valueOffset = baseline - valueBaseline;
  const contentHeight = Math.max(labelOffset + label.height, valueOffset + value.height);
  const contentTop = bottom - layout.sizes.rowPadding - contentHeight;
  label.y = contentTop + labelOffset;
  value.y = contentTop + valueOffset;

  const lineTop = contentTop - layout.sizes.rowPadding - LINE;
  return { elements: [createLine(`event-${row.key}-line`, lineTop, layout), label, value], top: lineTop };
};

const buildInfo = (rows: EventRow[], layout: EventLayout, bottom: number): Block => {
  let cursor = bottom - LINE;
  const elements: DesignElement[] = [createLine('event-info-line-end', cursor, layout)];

  [...rows].reverse().forEach((row) => {
    const block = buildRow(row, layout, cursor);
    elements.unshift(...block.elements);
    cursor = block.top;
  });

  return { elements, top: cursor };
};

const createTitle = (text: string, { format, frame, contentWidth }: EventLayout) => {
  return templateParts.createText({
    id: 'event-title',
    balance: true,
    text,
    font: 'display',
    fontSize: eventUtils.getTitleSize(text, format),
    fontWeight: 800,
    lineHeight: 0.98,
    letterSpacing: -0.045,
    color: 'fg',
    x: frame.side,
    y: 0,
    width: contentWidth,
  });
};

const stackMain = (values: Values, layout: EventLayout, bottom: number) => {
  const main: DesignElement[] = [];
  const rows = eventUtils.getRows(values);
  let cursor = bottom;

  if (values.description.trim()) {
    const description = createDescription(values.description, layout);
    cursor = templateParts.placeAbove(description, cursor) - layout.sizes.descriptionTop;
    main.unshift(description);
  }

  if (rows.length) {
    const info = buildInfo(rows, layout, cursor);
    main.unshift(...info.elements);
    cursor = info.top - layout.sizes.infoTop;
  }

  const title = createTitle(values.title, layout);
  cursor = templateParts.placeAbove(title, cursor);
  main.unshift(title);

  if (values.eyebrow.trim()) {
    const eyebrow = templateParts.createEyebrowAbove({
      id: 'event-eyebrow',
      text: values.eyebrow,
      x: layout.frame.side,
      bottom: cursor - EYEBROW_GAP,
    });
    main.unshift(eyebrow);
  }

  return main;
};

const buildEventDocument = ({ values, format, theme }: TemplateInput): DesignDocument => {
  const frame = templateParts.FRAMES[format];
  const { width, height } = FORMATS[format];
  const layout: EventLayout = { format, frame, sizes: EVENT[format], contentWidth: width - frame.side * 2 };
  const day = eventUtils.getDay(values.date);
  const header = templateParts.buildHeader('event', format);
  const bottom = height - frame.bottom;
  const cta = values.cta.trim() ? buildCta(values.cta, layout, bottom) : null;
  const main = stackMain(values, layout, cta ? cta.top - layout.sizes.ctaTop : bottom);

  const elements: DesignElement[] = [
    ...(day ? [createNumber(day, layout)] : []),
    ...header.elements,
    ...main,
    ...(cta?.elements ?? []),
  ];

  return { template: 'event', format, theme, background: 'bg', elements: templateParts.markTemplate(elements) };
};

const EVENT_TEXT_KEYS: Record<string, string> = {
  'event-eyebrow': 'eyebrow',
  'event-title': 'title',
  'event-date-value': 'date',
  'event-time-value': 'time',
  'event-place-value': 'place',
  'event-description': 'description',
  'event-cta-text': 'cta',
};

export { buildEventDocument, EVENT_TEXT_KEYS };
