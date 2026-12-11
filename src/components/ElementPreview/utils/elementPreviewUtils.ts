import { canvasUtils } from '../../../canvas/canvasUtils';
import { lineGeometryUtils } from '../../../canvas/ShapeNode/utils/lineGeometryUtils';
import { shapeGeometryUtils } from '../../../canvas/ShapeNode/utils/shapeGeometryUtils';
import type { DesignElement, Palette, QrElement, ShapeElement, TableElement } from '../../../design/types';
import { iconCatalog } from '../../../design/iconCatalog';
import { stickerArt } from '../../../design/stickerArt';
import { brandElementDrawUtils } from '../../../utils/brandElementDrawUtils';
import { iconDrawUtils } from '../../../utils/iconDrawUtils';
import { stickerDrawUtils } from '../../../utils/stickerDrawUtils';

const PADDING_SHARE = 0.16;
const MIN_LINE_THICKNESS = 6;
const MIN_STROKE = 1.5;
const QR_MODULES = 21;
const QR_FINDER = 7;
const QR_FINDER_CORE = 3;
const QR_QUIET = 1.5;
const TABLE_ROWS = 4;
const TABLE_COLUMNS = 3;
const TABLE_TEXT_SHARE = 0.55;
const TABLE_TEXT_HEIGHT = 0.22;

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
  scale: number;
};

type Frame = {
  width: number;
  height: number;
};

type Point = {
  x: number;
  y: number;
};

const fitBox = (width: number, height: number, frame: Frame): Box => {
  const padding = Math.min(frame.width, frame.height) * PADDING_SHARE;
  const scale = Math.min((frame.width - padding * 2) / width, (frame.height - padding * 2) / height);
  const fittedWidth = width * scale;
  const fittedHeight = height * scale;
  return {
    x: (frame.width - fittedWidth) / 2,
    y: (frame.height - fittedHeight) / 2,
    width: fittedWidth,
    height: fittedHeight,
    scale,
  };
};

const rotateAround = (context: CanvasRenderingContext2D, box: Box, rotation: number) => {
  if (!rotation) return;

  context.translate(box.x + box.width / 2, box.y + box.height / 2);
  context.rotate((rotation * Math.PI) / 180);
  context.translate(-(box.x + box.width / 2), -(box.y + box.height / 2));
};

const paintShape = (context: CanvasRenderingContext2D, element: ShapeElement, palette: Palette, scale: number) => {
  if (element.fill) {
    context.fillStyle = palette[element.fill];
    context.fill();
  }
  if (!element.stroke || element.strokeWidth <= 0) return;

  context.strokeStyle = palette[element.stroke];
  context.lineWidth = Math.max(element.strokeWidth * scale, MIN_STROKE);
  context.stroke();
};

const traceShape = (context: CanvasRenderingContext2D, element: ShapeElement, box: Box) => {
  const radius = element.cornerRadius * box.scale;
  context.beginPath();
  if (element.shape === 'ellipse') {
    context.ellipse(box.x + box.width / 2, box.y + box.height / 2, box.width / 2, box.height / 2, 0, 0, Math.PI * 2);
    return;
  }
  if (shapeGeometryUtils.isPolygonShape(element.shape)) {
    const points = shapeGeometryUtils.getPoints(element.shape, box, element.sides);
    shapeGeometryUtils.traceRounded(context, points, radius);
    return;
  }

  context.roundRect(box.x, box.y, box.width, box.height, canvasUtils.clampRadius(radius, box.width, box.height));
};

const drawArrowHead = (context: CanvasRenderingContext2D, from: Point, tip: Point, head: number) => {
  const angle = Math.atan2(tip.y - from.y, tip.x - from.x);
  const back = { x: tip.x - Math.cos(angle) * head, y: tip.y - Math.sin(angle) * head };
  const side = { x: (-Math.sin(angle) * head) / 2, y: (Math.cos(angle) * head) / 2 };
  context.setLineDash([]);
  context.beginPath();
  context.moveTo(tip.x, tip.y);
  context.lineTo(back.x + side.x, back.y + side.y);
  context.lineTo(back.x - side.x, back.y - side.y);
  context.closePath();
  context.fill();
};

const toPoints = (flat: number[], left: number, top: number) => {
  return Array.from({ length: flat.length / 2 }, (_, index) => ({
    x: left + flat[index * 2],
    y: top + flat[index * 2 + 1],
  }));
};

const drawLine = (context: CanvasRenderingContext2D, element: ShapeElement, palette: Palette, frame: Frame) => {
  const color = palette[element.stroke ?? element.fill ?? 'fg'];
  const box = fitBox(element.width, element.height, frame);
  const thickness = Math.max(lineGeometryUtils.getThickness(element) * box.scale, MIN_LINE_THICKNESS);
  const bend = (element.bend ?? 0) * box.scale;
  const height = Math.abs(bend) + thickness;
  const top = (frame.height - height) / 2;
  const points = toPoints(lineGeometryUtils.getPoints(box.width, height, thickness, bend), box.x, top);
  const isDotted = element.dash === 'dotted';

  context.strokeStyle = color;
  context.fillStyle = color;
  context.lineWidth = thickness;
  context.lineCap = isDotted ? 'round' : 'butt';
  context.lineJoin = 'round';
  context.setLineDash(lineGeometryUtils.getDash(element.dash, thickness) ?? []);
  context.beginPath();
  points.forEach((point, index) => (index === 0 ? context.moveTo(point.x, point.y) : context.lineTo(point.x, point.y)));
  context.stroke();
  if (element.arrowEnd)
    drawArrowHead(
      context,
      points[points.length - 2],
      points[points.length - 1],
      lineGeometryUtils.getArrowHead(thickness),
    );
};

const drawShape = (context: CanvasRenderingContext2D, element: ShapeElement, palette: Palette, frame: Frame) => {
  if (element.shape === 'line') return drawLine(context, element, palette, frame);

  const box = fitBox(element.width, element.height, frame);
  rotateAround(context, box, element.rotation);
  traceShape(context, element, box);
  paintShape(context, element, palette, box.scale);
};

const isFinder = (row: number, column: number) => {
  const far = QR_MODULES - QR_FINDER;
  return (
    (row < QR_FINDER && column < QR_FINDER) || (row < QR_FINDER && column >= far) || (row >= far && column < QR_FINDER)
  );
};

const isFinderDark = (row: number, column: number) => {
  const localRow = row % (QR_MODULES - QR_FINDER);
  const localColumn = column % (QR_MODULES - QR_FINDER);
  const ring = Math.min(localRow, localColumn, QR_FINDER - 1 - localRow, QR_FINDER - 1 - localColumn);
  return ring === 0 || ring >= (QR_FINDER - QR_FINDER_CORE) / 2;
};

const isModuleDark = (row: number, column: number) => {
  if (isFinder(row, column)) return isFinderDark(row, column);
  return (row * 7 + column * 13 + row * column) % 5 < 2;
};

const drawQr = (context: CanvasRenderingContext2D, element: QrElement, palette: Palette, frame: Frame) => {
  const box = fitBox(element.width, element.height, frame);
  const cell = box.width / (QR_MODULES + QR_QUIET * 2);
  const offset = QR_QUIET * cell;
  if (element.background) {
    context.fillStyle = palette[element.background];
    context.fillRect(box.x, box.y, box.width, box.height);
  }
  context.fillStyle = palette[element.color];
  for (let row = 0; row < QR_MODULES; row += 1) {
    for (let column = 0; column < QR_MODULES; column += 1) {
      if (isModuleDark(row, column)) {
        context.fillRect(box.x + offset + column * cell, box.y + offset + row * cell, cell + 0.5, cell + 0.5);
      }
    }
  }
};

const drawTable = (context: CanvasRenderingContext2D, element: TableElement, palette: Palette, frame: Frame) => {
  const box = fitBox(element.width, element.height, frame);
  const rowHeight = box.height / TABLE_ROWS;
  const columnWidth = box.width / TABLE_COLUMNS;
  context.strokeStyle = palette[element.lineColor];
  context.lineWidth = MIN_STROKE;
  context.strokeRect(box.x, box.y, box.width, box.height);
  context.beginPath();
  for (let index = 1; index < TABLE_ROWS; index += 1) {
    context.moveTo(box.x, box.y + index * rowHeight);
    context.lineTo(box.x + box.width, box.y + index * rowHeight);
  }
  for (let index = 1; index < TABLE_COLUMNS; index += 1) {
    context.moveTo(box.x + index * columnWidth, box.y);
    context.lineTo(box.x + index * columnWidth, box.y + box.height);
  }
  context.stroke();

  context.fillStyle = palette[element.color];
  for (let row = 0; row < TABLE_ROWS; row += 1) {
    const textHeight = rowHeight * TABLE_TEXT_HEIGHT * (row === 0 && element.hasHeader ? 1.4 : 1);
    for (let column = 0; column < TABLE_COLUMNS; column += 1) {
      const x = box.x + column * columnWidth + columnWidth * ((1 - TABLE_TEXT_SHARE) / 2);
      const y = box.y + row * rowHeight + (rowHeight - textHeight) / 2;
      context.fillRect(x, y, columnWidth * TABLE_TEXT_SHARE, textHeight);
    }
  }
};

const drawContent = (context: CanvasRenderingContext2D, element: DesignElement, palette: Palette, frame: Frame) => {
  switch (element.type) {
    case 'shape':
      return drawShape(context, element, palette, frame);
    case 'qr':
      return drawQr(context, element, palette, frame);
    case 'table':
      return drawTable(context, element, palette, frame);
    case 'brand': {
      const box = fitBox(element.width, element.height, frame);
      context.translate(box.x, box.y);
      brandElementDrawUtils.drawBrand(context, {
        element,
        width: box.width,
        height: box.height,
        color: palette[element.color],
      });
      return;
    }
    case 'sticker': {
      context.translate(frame.width * PADDING_SHARE, frame.height * PADDING_SHARE);
      stickerDrawUtils.drawSticker(context, {
        art: stickerArt.STICKER_ART[element.sticker],
        width: frame.width * (1 - PADDING_SHARE * 2),
        height: frame.height * (1 - PADDING_SHARE * 2),
        color: palette[element.color],
        text: element.text,
        textColor: palette[element.textColor ?? 'bg'],
      });
      return;
    }
    case 'icon': {
      context.translate(frame.width * PADDING_SHARE, frame.height * PADDING_SHARE);
      iconDrawUtils.drawIcon(context, {
        node: iconCatalog.ICON_NODES[element.icon],
        width: frame.width * (1 - PADDING_SHARE * 2),
        height: frame.height * (1 - PADDING_SHARE * 2),
        color: palette[element.color],
        strokeWidth: element.strokeWidth,
      });
      return;
    }
    default:
      return;
  }
};

const drawPreview = (context: CanvasRenderingContext2D, element: DesignElement, palette: Palette, frame: Frame) => {
  context.clearRect(0, 0, frame.width, frame.height);
  context.save();
  drawContent(context, element, palette, frame);
  context.restore();
};

const elementPreviewUtils = {
  drawPreview,
};

export { elementPreviewUtils };
