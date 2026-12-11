import { fontCatalog } from '../design/fontCatalog';
import type { StickerArt, StickerBox } from '../design/stickerArt';

const TEXT_WEIGHT = 800;
const TEXT_FILL = 0.78;
const TEXT_BASELINE_SHIFT = 0.06;

type StickerDraw = {
  art: StickerArt;
  width: number;
  height: number;
  color: string;
  text?: string;
  textColor: string;
};

const paths = new Map<string, Path2D>();

const getPath = (data: string) => {
  const cached = paths.get(data);
  if (cached) return cached;

  const path = new Path2D(data);
  paths.set(data, path);
  return path;
};

const drawText = (context: CanvasRenderingContext2D, box: StickerBox | undefined, text: string, color: string) => {
  if (!box) return;

  const label = text.toUpperCase();
  const family = fontCatalog.FONTS.display.family;
  let fontSize = box.height * TEXT_FILL;
  context.font = `${TEXT_WEIGHT} ${fontSize}px ${family}`;
  const measured = context.measureText(label).width;
  if (measured > box.width) fontSize *= box.width / measured;

  context.font = `${TEXT_WEIGHT} ${fontSize}px ${family}`;
  context.fillStyle = color;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(label, box.x + box.width / 2, box.y + box.height / 2 + fontSize * TEXT_BASELINE_SHIFT);
};

const drawSticker = (
  context: CanvasRenderingContext2D,
  { art, width, height, color, text, textColor }: StickerDraw,
) => {
  const scale = Math.min(width / art.width, height / art.height);
  context.save();
  context.translate((width - art.width * scale) / 2, (height - art.height * scale) / 2);
  context.scale(scale, scale);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = art.strokeWidth;
  context.strokeStyle = color;
  context.fillStyle = color;
  art.paths.forEach((data) => {
    if (art.mode === 'stroke') context.stroke(getPath(data));
    else context.fill(getPath(data), 'evenodd');
  });
  context.strokeStyle = textColor;
  context.lineWidth = art.inkStroke ?? 0;
  art.ink?.forEach((data) => context.stroke(getPath(data)));
  art.labels?.forEach((label) => drawText(context, label.box, label.text, textColor));
  if (text) drawText(context, art.textBox, text, textColor);
  context.restore();
};

const stickerDrawUtils = {
  drawSticker,
};

export { stickerDrawUtils };
