import { textLayoutUtils } from './textLayoutUtils';

const SOUND_WAVE_PATTERN = [0.28, 0.5, 0.82, 0.46, 1, 0.64, 0.36, 0.74, 0.52, 0.9, 0.42, 0.6, 0.3, 0.7, 0.4, 0.22];
const SOUND_WAVE_BAR = 6;
const SOUND_WAVE_GAP = 7;

const MIC_VIEWBOX_WIDTH = 22;
const MIC_VIEWBOX_HEIGHT = 28;
const MIC_STROKE = 1.9;
const MIC_PATH = 'M11 1A5 5 0 0 1 16 6V13A5 5 0 0 1 6 13V6A5 5 0 0 1 11 1ZM2 13a9 9 0 0 0 18 0M11 22v5M6 27h10';

const ARROW_VIEWBOX = 24;
const ARROW_STROKE = 2;
const ARROW_PATH = 'M3 12h18M14 5l7 7-7 7';

const LOGO_GAP_EM = 0.42;
const LOGO_BAR_WIDTH_EM = 0.045;
const LOGO_BAR_MIN_WIDTH = 2;
const LOGO_BAR_HEIGHT_EM = 0.9;
const LOGO_BAR_OPACITY = 0.45;
const LOGO_WORD = 'UNMUTE';
const LOGO_WORD_SIZE_EM = 0.6;
const LOGO_WORD_WEIGHT = 600;
const LOGO_WORD_TRACKING = 0.02;

const paths = new Map<string, Path2D>();

type StrokeOptions = {
  path: string;
  scaleX: number;
  scaleY: number;
  lineWidth: number;
  color: string;
};

const getPath = (path: string) => {
  const cached = paths.get(path);
  if (cached) return cached;

  const created = new Path2D(path);
  paths.set(path, created);
  return created;
};

const strokePath = (context: CanvasRenderingContext2D, { path, scaleX, scaleY, lineWidth, color }: StrokeOptions) => {
  context.save();
  context.scale(scaleX, scaleY);
  context.strokeStyle = color;
  context.lineWidth = lineWidth;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.stroke(getPath(path));
  context.restore();
};

const getMicWidth = (height: number) => {
  return (height * MIC_VIEWBOX_WIDTH) / MIC_VIEWBOX_HEIGHT;
};

const drawMic = (context: CanvasRenderingContext2D, height: number, color: string) => {
  const scale = height / MIC_VIEWBOX_HEIGHT;
  strokePath(context, { path: MIC_PATH, scaleX: scale, scaleY: scale, lineWidth: MIC_STROKE, color });
};

const drawArrow = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const scaleX = width / ARROW_VIEWBOX;
  const scaleY = height / ARROW_VIEWBOX;
  strokePath(context, { path: ARROW_PATH, scaleX, scaleY, lineWidth: ARROW_STROKE, color });
};

const getLogoParts = (size: number) => {
  const context = textLayoutUtils.getMeasureContext();
  const wordStyle = { font: 'display', fontSize: size * LOGO_WORD_SIZE_EM, fontWeight: LOGO_WORD_WEIGHT } as const;
  context.font = textLayoutUtils.getFont(wordStyle);
  const letterSpacing = LOGO_WORD_TRACKING * wordStyle.fontSize;
  const wordWidth = textLayoutUtils.measureWidth(context, LOGO_WORD, letterSpacing);
  const iconWidth = getMicWidth(size);
  const barWidth = Math.max(size * LOGO_BAR_WIDTH_EM, LOGO_BAR_MIN_WIDTH);
  const gap = size * LOGO_GAP_EM;

  return {
    wordStyle,
    letterSpacing,
    wordWidth,
    iconWidth,
    barWidth,
    gap,
    width: iconWidth + gap + barWidth + gap + wordWidth,
  };
};

const getLogoWidth = (size: number) => {
  return getLogoParts(size).width;
};

const drawLogo = (context: CanvasRenderingContext2D, width: number, height: number, color: string) => {
  const parts = getLogoParts(height);

  context.save();
  context.scale(width / parts.width, 1);

  drawMic(context, height, color);

  const barX = parts.iconWidth + parts.gap;
  const barHeight = height * LOGO_BAR_HEIGHT_EM;
  context.globalAlpha *= LOGO_BAR_OPACITY;
  context.fillStyle = color;
  context.fillRect(barX, (height - barHeight) / 2, parts.barWidth, barHeight);
  context.globalAlpha /= LOGO_BAR_OPACITY;

  const wordX = barX + parts.barWidth + parts.gap;
  context.font = textLayoutUtils.getFont(parts.wordStyle);
  const { ascent, descent } = textLayoutUtils.getFontMetrics(context, parts.wordStyle.fontSize);
  const baseline = (height - (ascent + descent)) / 2 + ascent;
  context.textBaseline = 'alphabetic';
  textLayoutUtils.fillSpacedText(context, {
    text: LOGO_WORD,
    x: wordX,
    y: baseline,
    letterSpacing: parts.letterSpacing,
  });

  context.restore();
};

const getSoundWaveWidth = (bars: number, scale = 1) => {
  return (bars * SOUND_WAVE_BAR + (bars - 1) * SOUND_WAVE_GAP) * scale;
};

const drawSoundWave = (
  context: CanvasRenderingContext2D,
  width: number,
  height: number,
  bars: number,
  color: string,
) => {
  const unit = width / getSoundWaveWidth(bars);
  const barWidth = SOUND_WAVE_BAR * unit;
  const gap = SOUND_WAVE_GAP * unit;

  context.fillStyle = color;
  for (let index = 0; index < bars; index += 1) {
    const barHeight = SOUND_WAVE_PATTERN[index % SOUND_WAVE_PATTERN.length] * height;
    const x = index * (barWidth + gap);
    const y = (height - barHeight) / 2;
    const radius = Math.min(barWidth, barHeight) / 2;
    context.beginPath();
    context.roundRect(x, y, barWidth, barHeight, radius);
    context.fill();
  }
};

const brandDrawUtils = {
  SOUND_WAVE_PATTERN,
  getMicWidth,
  drawMic,
  drawArrow,
  getLogoWidth,
  drawLogo,
  getSoundWaveWidth,
  drawSoundWave,
};

export { brandDrawUtils };
