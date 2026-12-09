import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import { eventUtils } from '../../templates/Event/utils/eventUtils';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import type { DesignDocument, DesignElement } from '../types';
import { templateParts } from './templateParts';
import type { TemplateInput } from './templateTypes';

const EVENT: Record<
  Format,
  {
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
  }
> = {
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

const getFirstBaseline = (element: DesignElement) => {
  if (element.type !== 'text') return 0;
  return textLayoutUtils.layoutText(element).lines[0]?.baseline ?? 0;
};

const buildEventDocument = ({ values, format, theme }: TemplateInput): DesignDocument => {
  const frame = templateParts.FRAMES[format];
  const event = EVENT[format];
  const { width, height } = FORMATS[format];
  const contentWidth = width - frame.side * 2;
  const elements: DesignElement[] = [];

  const day = eventUtils.getDay(values.date);
  if (day) {
    elements.push(
      templateParts.createOutlineNumber({
        id: 'event-number',
        text: day,
        fontSize: event.numberSize,
        right: NUMBER_RIGHT,
        top: event.numberTop,
        format,
      }),
    );
  }

  const header = templateParts.buildHeader('event', format);
  const ctaElements: DesignElement[] = [];
  let cursor = height - frame.bottom;

  if (values.cta.trim()) {
    const textWidth = contentWidth - event.ctaPaddingX * 2 - ARROW_SIZE - CTA_GAP;
    const ctaStyle = {
      text: values.cta,
      font: 'display',
      fontSize: event.ctaSize,
      fontWeight: 600,
      lineHeight: 1.1,
      letterSpacing: -0.03,
    } as const;
    const ctaText = templateParts.createText({
      ...ctaStyle,
      id: 'event-cta-text',
      color: 'on-lime',
      x: frame.side + event.ctaPaddingX,
      y: 0,
      width: Math.min(textLayoutUtils.measureNaturalWidth(ctaStyle), textWidth),
    });
    const innerHeight = Math.max(ctaText.height, ARROW_SIZE);
    const ctaHeight = innerHeight + event.ctaPaddingY * 2;
    const ctaTop = cursor - ctaHeight;
    ctaText.y = ctaTop + (ctaHeight - ctaText.height) / 2;
    ctaElements.push(
      templateParts.createRect({
        id: 'event-cta',
        x: frame.side,
        y: ctaTop,
        width: contentWidth,
        height: ctaHeight,
        fill: 'lime',
      }),
      ctaText,
      templateParts.createBrand({
        id: 'event-cta-arrow',
        brand: 'arrow',
        color: 'on-lime',
        x: frame.side + contentWidth - event.ctaPaddingX - ARROW_SIZE,
        y: ctaTop + (ctaHeight - ARROW_SIZE) / 2,
        width: ARROW_SIZE,
        height: ARROW_SIZE,
      }),
    );
    cursor = ctaTop - event.ctaTop;
  }

  const main: DesignElement[] = [];

  if (values.description.trim()) {
    const description = templateParts.createText({
      id: 'event-description',
      pretty: true,
      text: values.description,
      font: 'body',
      fontSize: event.descriptionSize,
      fontWeight: 500,
      lineHeight: 1.42,
      letterSpacing: 0,
      color: 'fg-2',
      x: frame.side,
      y: 0,
      width: DESCRIPTION_WIDTH,
    });
    description.y = cursor - description.height;
    cursor = description.y - event.descriptionTop;
    main.unshift(description);
  }

  const rows = eventUtils.getRows(values);
  if (rows.length) {
    const valueX = frame.side + LABEL_COLUMN + COLUMN_GAP;
    const rowElements: DesignElement[] = [];
    cursor -= LINE;
    rowElements.push(
      templateParts.createRect({
        id: 'event-info-line-end',
        x: frame.side,
        y: cursor,
        width: contentWidth,
        height: LINE,
        fill: 'line',
      }),
    );
    [...rows].reverse().forEach((row) => {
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
        fontSize: event.valueSize,
        fontWeight: 600,
        lineHeight: 1.15,
        letterSpacing: -0.03,
        color: 'fg',
        x: valueX,
        y: 0,
        width: frame.side + contentWidth - valueX,
      });
      const labelBaseline = getFirstBaseline(label);
      const valueBaseline = getFirstBaseline(value);
      const baseline = Math.max(labelBaseline, valueBaseline);
      const labelOffset = baseline - labelBaseline;
      const valueOffset = baseline - valueBaseline;
      const contentHeight = Math.max(labelOffset + label.height, valueOffset + value.height);
      const contentTop = cursor - event.rowPadding - contentHeight;
      label.y = contentTop + labelOffset;
      value.y = contentTop + valueOffset;
      const lineTop = contentTop - event.rowPadding - LINE;
      rowElements.unshift(
        templateParts.createRect({
          id: `event-${row.key}-line`,
          x: frame.side,
          y: lineTop,
          width: contentWidth,
          height: LINE,
          fill: 'line',
        }),
        label,
        value,
      );
      cursor = lineTop;
    });
    main.unshift(...rowElements);
    cursor -= event.infoTop;
  }

  const title = templateParts.createText({
    id: 'event-title',
    balance: true,
    text: values.title,
    font: 'display',
    fontSize: eventUtils.getTitleSize(values.title, format),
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
  main.unshift(title);

  if (values.eyebrow.trim()) {
    const eyebrowTop = cursor - EYEBROW_GAP - templateParts.EYEBROW_HEIGHT;
    main.unshift(
      templateParts.createEyebrow({
        id: 'event-eyebrow',
        text: values.eyebrow,
        x: frame.side,
        y: eyebrowTop,
        marker: true,
        color: 'fg',
      }),
    );
  }

  elements.push(...header.elements, ...main, ...ctaElements);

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
