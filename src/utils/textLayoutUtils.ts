import { richTextUtils, type Segment } from '../brand/RichText/utils/richTextUtils';
import { designTokens } from '../design/designTokens';
import type { TextElement } from '../design/types';

const ACCENT_PADDING_EM = 0.12;
const ACCENT_MARGIN_EM = -0.04;
const MUTE_OVERHANG_EM = 0.08;
const MUTE_THICKNESS_EM = 0.1;
const MUTE_MIN_THICKNESS = 3;
const MUTE_TOP_RATIO = 0.52;
const MUTE_ANGLE = (-4 * Math.PI) / 180;
const MARKER_SIZE_EM = 14 / 22;
const MARKER_GAP_EM = 14 / 22;
const MARKER_RAISE_EM = 1 / 22;
const OUTLINE_WIDTH = 3;
const WRAP_TOLERANCE = 0.5;
const BALANCE_STEPS = 14;
const PRETTY_MIN_FILL = 0.8;

type TextStyle = Pick<
  TextElement,
  'text' | 'font' | 'fontSize' | 'fontWeight' | 'letterSpacing' | 'lineHeight' | 'uppercase' | 'marker' | 'width'
> & {
  align?: TextElement['align'];
  balance?: boolean;
  pretty?: boolean;
};

type Item = {
  text: string;
  kind: Segment['kind'];
  segment: number;
  isSpace: boolean;
};

type LayoutRun = {
  kind: Segment['kind'];
  text: string;
  x: number;
  width: number;
};

type LayoutLine = {
  runs: LayoutRun[];
  x: number;
  width: number;
  top: number;
  baseline: number;
};

type TextLayout = {
  lines: LayoutLine[];
  width: number;
  height: number;
  fontSize: number;
  ascent: number;
  descent: number;
  letterSpacing: number;
  font: string;
  hasMarker: boolean;
};

type TextColors = {
  text: string;
  accent: string;
  onAccent: string;
  mute: string;
  marker: string;
  outline?: string;
};

let measureContext: CanvasRenderingContext2D | null = null;

const setPreciseRendering = (context: CanvasRenderingContext2D) => {
  if ('textRendering' in context) context.textRendering = 'geometricPrecision';
};

const getMeasureContext = () => {
  if (!measureContext) measureContext = document.createElement('canvas').getContext('2d');
  if (!measureContext) throw new Error('Canvas 2D is not available');
  setPreciseRendering(measureContext);
  return measureContext;
};

const supportsLetterSpacing = () => {
  return typeof CanvasRenderingContext2D !== 'undefined' && 'letterSpacing' in CanvasRenderingContext2D.prototype;
};

const getFont = (style: Pick<TextStyle, 'font' | 'fontSize' | 'fontWeight'>) => {
  return `${style.fontWeight} ${style.fontSize}px ${designTokens.FONT_FAMILIES[style.font]}`;
};

const measureWidth = (context: CanvasRenderingContext2D, text: string, letterSpacing: number) => {
  if (!text) return 0;
  if (supportsLetterSpacing()) {
    context.letterSpacing = `${letterSpacing}px`;
    const width = context.measureText(text).width;
    context.letterSpacing = '0px';
    return width;
  }
  return context.measureText(text).width + letterSpacing * [...text].length;
};

type SpacedTextOptions = {
  text: string;
  x: number;
  y: number;
  letterSpacing: number;
  mode?: 'fill' | 'stroke';
};

const fillSpacedText = (context: CanvasRenderingContext2D, options: SpacedTextOptions) => {
  const { text, x, y, letterSpacing, mode = 'fill' } = options;
  const draw = (value: string, left: number) => {
    if (mode === 'stroke') context.strokeText(value, left, y);
    else context.fillText(value, left, y);
  };

  if (letterSpacing === 0) return draw(text, x);

  if (supportsLetterSpacing()) {
    context.letterSpacing = `${letterSpacing}px`;
    draw(text, x);
    context.letterSpacing = '0px';
    return;
  }

  const characters = [...text];
  characters.forEach((character, index) => {
    const prefix = characters.slice(0, index).join('');
    draw(character, x + context.measureText(prefix).width + letterSpacing * index);
  });
};

const toItems = (segments: Segment[]) => {
  const items: Item[] = [];
  segments.forEach((segment, segmentIndex) => {
    if (segment.kind === 'mute') {
      items.push({ text: segment.text, kind: segment.kind, segment: segmentIndex, isSpace: false });
      return;
    }
    segment.text
      .split(/( )/)
      .filter(Boolean)
      .forEach((part) => {
        items.push({ text: part, kind: segment.kind, segment: segmentIndex, isSpace: part === ' ' });
      });
  });
  return items;
};

const groupWords = (items: Item[]) => {
  const groups: { gap: Item[]; word: Item[] }[] = [];
  let gap: Item[] = [];
  let word: Item[] = [];

  items.forEach((item) => {
    if (item.isSpace) {
      if (word.length) {
        groups.push({ gap, word });
        gap = [];
        word = [];
      }
      gap.push(item);
      return;
    }
    word.push(item);
  });
  if (word.length) groups.push({ gap, word });
  return groups;
};

const mergeRuns = (items: Item[]) => {
  const runs: { kind: Segment['kind']; text: string; segment: number }[] = [];
  items.forEach((item) => {
    const last = runs[runs.length - 1];
    if (last && last.kind === item.kind && (item.kind === 'plain' || last.segment === item.segment)) {
      last.text += item.text;
      return;
    }
    runs.push({ kind: item.kind, text: item.text, segment: item.segment });
  });
  return runs;
};

type Measurer = {
  context: CanvasRenderingContext2D;
  style: TextStyle;
  fontSize: number;
  letterSpacing: number;
  accentExtra: number;
  markerWidth: number;
  maxWidth: number;
};

const createMeasurer = (style: TextStyle): Measurer => {
  const fontSize = style.fontSize;
  return {
    context: getMeasureContext(),
    style,
    fontSize,
    letterSpacing: style.letterSpacing * fontSize,
    accentExtra: (ACCENT_PADDING_EM + ACCENT_MARGIN_EM) * 2 * fontSize,
    markerWidth: style.marker ? (MARKER_SIZE_EM + MARKER_GAP_EM) * fontSize : 0,
    maxWidth: style.width,
  };
};

const getFontMetrics = (context: CanvasRenderingContext2D, fontSize: number) => {
  const metrics = context.measureText('Hg');
  return {
    ascent: metrics.fontBoundingBoxAscent ?? fontSize * 0.9,
    descent: metrics.fontBoundingBoxDescent ?? fontSize * 0.25,
  };
};

const measureItems = (items: Item[], measurer: Measurer) => {
  return mergeRuns(items).reduce((sum, run) => {
    const accentExtra = run.kind === 'accent' ? measurer.accentExtra : 0;
    return sum + measureWidth(measurer.context, run.text, measurer.letterSpacing) + accentExtra;
  }, 0);
};

const wrapSegments = (segments: Segment[], width: number, isFirst: boolean, measurer: Measurer) => {
  const lines: Item[][] = [];
  let line: Item[] = [];

  groupWords(toItems(segments)).forEach(({ gap, word }) => {
    const offset = isFirst && lines.length === 0 ? measurer.markerWidth : 0;
    const candidate = line.length ? [...line, ...gap, ...word] : word;
    if (line.length && offset + measureItems(candidate, measurer) > width + WRAP_TOLERANCE) {
      lines.push(line);
      line = word;
      return;
    }
    line = candidate;
  });
  lines.push(line);

  return lines;
};

const countWords = (items: Item[]) => {
  return items.filter((item, index) => !item.isSpace && (index === 0 || items[index - 1].isSpace)).length;
};

const avoidOrphan = (lines: Item[][], measurer: Measurer) => {
  if (!measurer.style.pretty || lines.length < 2) return lines;

  const last = lines[lines.length - 1];
  const previous = lines[lines.length - 2];
  if (countWords(last) !== 1 || countWords(previous) < 2) return lines;

  const spaceIndex = previous.reduce((found, item, index) => (item.isSpace ? index : found), -1);
  if (spaceIndex < 0) return lines;
  if (measureItems(previous.slice(0, spaceIndex), measurer) < measurer.maxWidth * PRETTY_MIN_FILL) return lines;

  return [
    ...lines.slice(0, -2),
    previous.slice(0, spaceIndex),
    [...previous.slice(spaceIndex + 1), previous[spaceIndex], ...last],
  ];
};

const balanceSegments = (segments: Segment[], isFirst: boolean, measurer: Measurer) => {
  const { maxWidth } = measurer;
  const greedy = avoidOrphan(wrapSegments(segments, maxWidth, isFirst, measurer), measurer);
  if (!measurer.style.balance || greedy.length < 2 || !Number.isFinite(maxWidth)) return greedy;

  let low = maxWidth / greedy.length;
  let high = maxWidth;
  let best = greedy;
  for (let step = 0; step < BALANCE_STEPS; step += 1) {
    const middle = (low + high) / 2;
    const candidate = wrapSegments(segments, middle, isFirst, measurer);
    if (candidate.length <= greedy.length) {
      best = candidate;
      high = middle;
    } else {
      low = middle;
    }
  }
  return best;
};

const wrapText = (measurer: Measurer) => {
  const { style } = measurer;
  const text = style.uppercase ? style.text.toUpperCase() : style.text;
  const wrapped: Item[][] = [];

  richTextUtils.parse(text.replace(/ {2,}/g, ' ')).forEach((segments) => {
    wrapped.push(...balanceSegments(segments, wrapped.length === 0, measurer));
  });

  return wrapped;
};

const getAlignedX = (align: TextElement['align'], boxWidth: number, contentWidth: number) => {
  if (align === 'center') return (boxWidth - contentWidth) / 2;
  if (align === 'right') return boxWidth - contentWidth;
  return 0;
};

const buildRuns = (items: Item[], startX: number, measurer: Measurer) => {
  const accentShift = (ACCENT_PADDING_EM + ACCENT_MARGIN_EM) * measurer.fontSize;
  let cursor = startX;

  return mergeRuns(items).map((run): LayoutRun => {
    const width = measureWidth(measurer.context, run.text, measurer.letterSpacing);
    const isAccent = run.kind === 'accent';
    const x = isAccent ? cursor + accentShift : cursor;
    cursor += isAccent ? width + measurer.accentExtra : width;
    return { kind: run.kind, text: run.text, x, width };
  });
};

type LineMetrics = {
  lineHeight: number;
  ascent: number;
  descent: number;
};

const buildLine = (items: Item[], index: number, measurer: Measurer, metrics: LineMetrics): LayoutLine => {
  const { maxWidth } = measurer;
  const { lineHeight, ascent, descent } = metrics;
  const offset = index === 0 ? measurer.markerWidth : 0;
  const contentWidth = offset + measureItems(items, measurer);
  const boxWidth = Number.isFinite(maxWidth) ? maxWidth : contentWidth;
  const x = getAlignedX(measurer.style.align ?? 'left', boxWidth, contentWidth);
  const top = index * lineHeight;
  const baseline = top + (lineHeight - (ascent + descent)) / 2 + ascent;

  return { runs: buildRuns(items, x + offset, measurer), x, width: contentWidth, top, baseline };
};

const layoutText = (style: TextStyle): TextLayout => {
  const measurer = createMeasurer(style);
  const { context, fontSize, letterSpacing, maxWidth } = measurer;
  const font = getFont(style);
  const lineHeight = style.lineHeight * fontSize;

  context.font = font;
  const { ascent, descent } = getFontMetrics(context, fontSize);
  const lines = wrapText(measurer).map((items, index) =>
    buildLine(items, index, measurer, { lineHeight, ascent, descent }),
  );
  const naturalWidth = Math.max(...lines.map((line) => line.width), 0);

  return {
    lines,
    width: Number.isFinite(maxWidth) ? maxWidth : naturalWidth,
    height: lines.length * lineHeight,
    fontSize,
    ascent,
    descent,
    letterSpacing,
    font,
    hasMarker: Boolean(style.marker),
  };
};

const measureNaturalWidth = (style: Omit<TextStyle, 'width'>) => {
  return Math.ceil(layoutText({ ...style, width: Infinity }).width) + 1;
};

const drawMarker = (context: CanvasRenderingContext2D, layout: TextLayout, line: LayoutLine, color: string) => {
  const size = MARKER_SIZE_EM * layout.fontSize;
  context.fillStyle = color;
  context.fillRect(line.x, line.baseline - MARKER_RAISE_EM * layout.fontSize - size, size, size);
};

const drawAccent = (context: CanvasRenderingContext2D, layout: TextLayout, run: LayoutRun, contentTop: number) => {
  const padding = ACCENT_PADDING_EM * layout.fontSize;
  const left = Math.max(run.x - padding, 0);
  const right = Math.min(run.x + run.width + padding, layout.width);
  context.fillRect(left, contentTop, right - left, layout.ascent + layout.descent);
};

const drawRunText = (
  context: CanvasRenderingContext2D,
  layout: TextLayout,
  run: LayoutRun,
  line: LayoutLine,
  colors: TextColors,
) => {
  const text = { text: run.text, x: run.x, y: line.baseline, letterSpacing: layout.letterSpacing };

  if (colors.outline) {
    context.strokeStyle = colors.outline;
    context.lineWidth = OUTLINE_WIDTH;
    context.lineJoin = 'round';
    fillSpacedText(context, { ...text, mode: 'stroke' });
    return;
  }

  context.fillStyle = run.kind === 'accent' ? colors.onAccent : colors.text;
  fillSpacedText(context, text);
};

const drawMute = (context: CanvasRenderingContext2D, layout: TextLayout, run: LayoutRun, contentTop: number) => {
  const { fontSize } = layout;
  const overhang = MUTE_OVERHANG_EM * fontSize;
  const width = run.width + overhang * 2;
  const thickness = Math.max(MUTE_THICKNESS_EM * fontSize, MUTE_MIN_THICKNESS);
  const centerX = run.x - overhang + width / 2;
  const centerY = contentTop + (layout.ascent + layout.descent) * MUTE_TOP_RATIO;

  context.save();
  context.translate(centerX, centerY);
  context.rotate(MUTE_ANGLE);
  context.fillRect(-width / 2, -thickness / 2, width, thickness);
  context.restore();
};

const drawLine = (context: CanvasRenderingContext2D, layout: TextLayout, line: LayoutLine, colors: TextColors) => {
  const contentTop = line.baseline - layout.ascent;
  const accents = line.runs.filter((run) => run.kind === 'accent');
  const mutes = line.runs.filter((run) => run.kind === 'mute');

  context.fillStyle = colors.accent;
  accents.forEach((run) => drawAccent(context, layout, run, contentTop));
  line.runs.forEach((run) => drawRunText(context, layout, run, line, colors));
  mutes.forEach((run) => {
    context.fillStyle = colors.mute;
    drawMute(context, layout, run, contentTop);
  });
};

const drawLayout = (context: CanvasRenderingContext2D, layout: TextLayout, colors: TextColors) => {
  context.save();
  setPreciseRendering(context);
  context.font = layout.font;
  context.textBaseline = 'alphabetic';
  context.textAlign = 'left';

  layout.lines.forEach((line, lineIndex) => {
    if (layout.hasMarker && lineIndex === 0) drawMarker(context, layout, line, colors.marker);
    drawLine(context, layout, line, colors);
  });

  context.restore();
};

const textLayoutUtils = {
  getFont,
  measureWidth,
  fillSpacedText,
  layoutText,
  measureNaturalWidth,
  drawLayout,
  getMeasureContext,
  getFontMetrics,
};

export { textLayoutUtils, type TextColors, type TextLayout, type TextStyle };
