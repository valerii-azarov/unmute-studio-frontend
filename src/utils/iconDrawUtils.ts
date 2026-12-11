import type { IconNode } from 'lucide';

const ICON_VIEWBOX = 24;
const FILL_CURRENT = 'currentColor';

type IconPart = {
  path: Path2D;
  isFilled: boolean;
};

type IconDraw = {
  node: IconNode;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
};

const parts = new Map<IconNode, IconPart[]>();

const readNumber = (attrs: Record<string, string | number | undefined>, key: string) => Number(attrs[key] ?? 0);

const createPath = (tag: string, attrs: Record<string, string | number | undefined>) => {
  const path = new Path2D();
  const read = (key: string) => readNumber(attrs, key);
  switch (tag) {
    case 'path':
      path.addPath(new Path2D(String(attrs.d)));
      break;
    case 'circle':
      path.arc(read('cx'), read('cy'), read('r'), 0, Math.PI * 2);
      break;
    case 'ellipse':
      path.ellipse(read('cx'), read('cy'), read('rx'), read('ry'), 0, 0, Math.PI * 2);
      break;
    case 'rect':
      path.roundRect(read('x'), read('y'), read('width'), read('height'), read('rx'));
      break;
    case 'line':
      path.moveTo(read('x1'), read('y1'));
      path.lineTo(read('x2'), read('y2'));
      break;
    case 'polyline':
    case 'polygon':
      path.addPath(new Path2D(`M${String(attrs.points)}${tag === 'polygon' ? 'Z' : ''}`));
      break;
  }
  return path;
};

const getParts = (node: IconNode) => {
  const cached = parts.get(node);
  if (cached) return cached;

  const created = node.map(([tag, attrs]) => ({ path: createPath(tag, attrs), isFilled: attrs.fill === FILL_CURRENT }));
  parts.set(node, created);
  return created;
};

const drawIcon = (context: CanvasRenderingContext2D, { node, width, height, color, strokeWidth }: IconDraw) => {
  const scale = Math.min(width, height) / ICON_VIEWBOX;
  context.save();
  context.translate((width - ICON_VIEWBOX * scale) / 2, (height - ICON_VIEWBOX * scale) / 2);
  context.scale(scale, scale);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = strokeWidth;
  context.strokeStyle = color;
  context.fillStyle = color;
  getParts(node).forEach(({ path, isFilled }) => {
    if (isFilled) context.fill(path);
    context.stroke(path);
  });
  context.restore();
};

const iconDrawUtils = {
  ICON_VIEWBOX,
  drawIcon,
};

export { iconDrawUtils };
