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

const fillSpacedText = (
  context: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  letterSpacing: number,
  mode: 'fill' | 'stroke' = 'fill',
) => {
  const draw = (value: string, left: number) => {
    if (mode === 'stroke') context.strokeText(value, left, y);
    else context.fillText(value, left, y);
  };

  if (letterSpacing === 0) {
    draw(text, x);
    return;
  }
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

const layoutText = (style: TextStyle): TextLayout => {
  const context = getMeasureContext();
  const font = getFont(style);
  const fontSize = style.fontSize;
  const letterSpacing = style.letterSpacing * fontSize;
  const accentExtra = (ACCENT_PADDING_EM + ACCENT_MARGIN_EM) * 2 * fontSize;
  const markerWidth = style.marker ? (MARKER_SIZE_EM + MARKER_GAP_EM) * fontSize : 0;
  const lineHeight = style.lineHeight * fontSize;
  const maxWidth = style.width;

  context.font = font;
  const metrics = context.measureText('Hg');
  const ascent = metrics.fontBoundingBoxAscent ?? fontSize * 0.9;
  const descent = metrics.fontBoundingBoxDescent ?? fontSize * 0.25;

  const measureItems = (items: Item[]) => {
    return mergeRuns(items).reduce((sum, run) => {
      return sum + measureWidth(context, run.text, letterSpacing) + (run.kind === 'accent' ? accentExtra : 0);
    }, 0);
  };

  const text = style.uppercase ? style.text.toUpperCase() : style.text;
  const hardLines = richTextUtils.parse(text.replace(/ {2,}/g, ' '));
  const wrapped: Item[][] = [];

  const wrapSegments = (segments: Segment[], width: number, isFirst: boolean) => {
    const result: Item[][] = [];
    let line: Item[] = [];
    groupWords(toItems(segments)).forEach(({ gap, word }) => {
      const offset = isFirst && result.length === 0 ? markerWidth : 0;
      const candidate = line.length ? [...line, ...gap, ...word] : word;
      if (line.length && offset + measureItems(candidate) > width + WRAP_TOLERANCE) {
        result.push(line);
        line = word;
        return;
      }
      line = candidate;
    });
    result.push(line);
    return result;
  };

  const countWords = (items: Item[]) => {
    return items.filter((item, index) => !item.isSpace && (index === 0 || items[index - 1].isSpace)).length;
  };

  const avoidOrphan = (result: Item[][]) => {
    if (!style.pretty || result.length < 2) return result;

    const last = result[result.length - 1];
    const previous = result[result.length - 2];
    if (countWords(last) !== 1 || countWords(previous) < 2) return result;

    const spaceIndex = previous.reduce((found, item, index) => (item.isSpace ? index : found), -1);
    if (spaceIndex < 0) return result;
    if (measureItems(previous.slice(0, spaceIndex)) < maxWidth * PRETTY_MIN_FILL) return result;

    return [
      ...result.slice(0, -2),
      previous.slice(0, spaceIndex),
      [...previous.slice(spaceIndex + 1), previous[spaceIndex], ...last],
    ];
  };

  const balanceSegments = (segments: Segment[], isFirst: boolean) => {
    const greedy = avoidOrphan(wrapSegments(segments, maxWidth, isFirst));
    if (!style.balance || greedy.length < 2 || !Number.isFinite(maxWidth)) return greedy;

    let low = maxWidth / greedy.length;
    let high = maxWidth;
    let best = greedy;
    for (let step = 0; step < BALANCE_STEPS; step += 1) {
      const middle = (low + high) / 2;
      const candidate = wrapSegments(segments, middle, isFirst);
      if (candidate.length <= greedy.length) {
        best = candidate;
        high = middle;
      } else {
        low = middle;
      }
    }
    return best;
  };

  hardLines.forEach((segments) => {
    wrapped.push(...balanceSegments(segments, wrapped.length === 0));
  });

  const lines = wrapped.map((items, index): LayoutLine => {
    const offset = index === 0 ? markerWidth : 0;
    const contentWidth = offset + measureItems(items);
    const boxWidth = Number.isFinite(maxWidth) ? maxWidth : contentWidth;
    const align = style.align ?? 'left';
    const x = align === 'center' ? (boxWidth - contentWidth) / 2 : align === 'right' ? boxWidth - contentWidth : 0;
    const top = index * lineHeight;
    const baseline = top + (lineHeight - (ascent + descent)) / 2 + ascent;

    let cursor = x + offset;
    const runs = mergeRuns(items).map((run): LayoutRun => {
      const width = measureWidth(context, run.text, letterSpacing);
      if (run.kind === 'accent') {
        const textX = cursor + (ACCENT_PADDING_EM + ACCENT_MARGIN_EM) * fontSize;
        cursor += width + accentExtra;
        return { kind: run.kind, text: run.text, x: textX, width };
      }
      const textX = cursor;
      cursor += width;
      return { kind: run.kind, text: run.text, x: textX, width };
    });

    return { runs, x, width: contentWidth, top, baseline };
  });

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

const drawLayout = (context: CanvasRenderingContext2D, layout: TextLayout, colors: TextColors) => {
  const { fontSize, ascent, descent, letterSpacing } = layout;
  const contentHeight = ascent + descent;

  context.save();
  setPreciseRendering(context);
  context.font = layout.font;
  context.textBaseline = 'alphabetic';
  context.textAlign = 'left';

  layout.lines.forEach((line, lineIndex) => {
    const contentTop = line.baseline - ascent;

    if (layout.hasMarker && lineIndex === 0) {
      const size = MARKER_SIZE_EM * fontSize;
      context.fillStyle = colors.marker;
      context.fillRect(line.x, line.baseline - MARKER_RAISE_EM * fontSize - size, size, size);
    }

    line.runs.forEach((run) => {
      if (run.kind !== 'accent') return;

      const padding = ACCENT_PADDING_EM * fontSize;
      const left = Math.max(run.x - padding, 0);
      const right = Math.min(run.x + run.width + padding, layout.width);
      context.fillStyle = colors.accent;
      context.fillRect(left, contentTop, right - left, contentHeight);
    });

    line.runs.forEach((run) => {
      if (colors.outline) {
        context.strokeStyle = colors.outline;
        context.lineWidth = OUTLINE_WIDTH;
        context.lineJoin = 'round';
        fillSpacedText(context, run.text, run.x, line.baseline, letterSpacing, 'stroke');
        return;
      }
      context.fillStyle = run.kind === 'accent' ? colors.onAccent : colors.text;
      fillSpacedText(context, run.text, run.x, line.baseline, letterSpacing);
    });

    line.runs.forEach((run) => {
      if (run.kind !== 'mute') return;

      const overhang = MUTE_OVERHANG_EM * fontSize;
      const width = run.width + overhang * 2;
      const thickness = Math.max(MUTE_THICKNESS_EM * fontSize, MUTE_MIN_THICKNESS);
      const centerX = run.x - overhang + width / 2;
      const centerY = contentTop + contentHeight * MUTE_TOP_RATIO;
      context.save();
      context.translate(centerX, centerY);
      context.rotate(MUTE_ANGLE);
      context.fillStyle = colors.mute;
      context.fillRect(-width / 2, -thickness / 2, width, thickness);
      context.restore();
    });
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
};

export { textLayoutUtils, type TextColors, type TextLayout, type TextStyle };
