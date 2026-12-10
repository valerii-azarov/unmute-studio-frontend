import type { FontWeight, TableElement } from '../design/types';
import { textLayoutUtils, type TextLayout, type TextStyle } from './textLayoutUtils';

const CELL_SEPARATOR = '|';
const PADDING_X_EM = 0.5;
const PADDING_Y_EM = 0.55;
const LINE_HEIGHT = 1.3;
const BODY_WEIGHT: FontWeight = 500;
const HEADER_WEIGHT: FontWeight = 700;
const MIN_COLUMN_SHARE = 0.15;

type TableCell = {
  layout: TextLayout;
  x: number;
};

type TableRow = {
  cells: TableCell[];
  y: number;
  height: number;
  isHeader: boolean;
};

type TableLayout = {
  rows: TableRow[];
  height: number;
  paddingX: number;
  paddingY: number;
};

type TableSource = Pick<TableElement, 'text' | 'fontSize' | 'width' | 'hasHeader'>;

const parseRows = (text: string) => {
  const rows = text
    .split('\n')
    .filter((line) => line.trim())
    .map((line) => line.split(CELL_SEPARATOR).map((cell) => cell.trim()));
  const columnCount = Math.max(1, ...rows.map((row) => row.length));
  return rows.map((row) => Array.from({ length: columnCount }, (_, index) => row[index] ?? ''));
};

const getCellStyle = (source: TableSource, text: string, isHeader: boolean, width: number): TextStyle => ({
  text,
  font: 'body',
  fontSize: source.fontSize,
  fontWeight: isHeader ? HEADER_WEIGHT : BODY_WEIGHT,
  letterSpacing: 0,
  lineHeight: LINE_HEIGHT,
  width,
});

const getNaturalWidths = (rows: string[][], source: TableSource, paddingX: number) => {
  return rows[0].map((_, column) => {
    const widths = rows.map((row, index) => {
      const style = getCellStyle(source, row[column], source.hasHeader && index === 0, Infinity);
      return textLayoutUtils.measureNaturalWidth(style);
    });
    return Math.max(...widths) + paddingX * 2;
  });
};

const getColumnWidths = (rows: string[][], source: TableSource, paddingX: number) => {
  const naturals = getNaturalWidths(rows, source, paddingX);
  const minimum = source.width * MIN_COLUMN_SHARE;
  const widths = naturals.map(() => 0);
  let open = naturals.map((_, index) => index);
  let remaining = source.width;

  while (open.length) {
    const fairShare = remaining / open.length;
    const fitting = open.filter((index) => naturals[index] <= fairShare);
    if (!fitting.length) break;

    fitting.forEach((index) => {
      widths[index] = Math.max(naturals[index], minimum);
      remaining -= widths[index];
    });
    open = open.filter((index) => !fitting.includes(index));
  }

  const openTotal = open.reduce((sum, index) => sum + naturals[index], 0) || 1;
  open.forEach((index) => (widths[index] = (naturals[index] / openTotal) * remaining));
  const total = widths.reduce((sum, width) => sum + width, 0) || 1;
  return widths.map((width) => (width / total) * source.width);
};

const layoutTable = (source: TableSource): TableLayout => {
  const paddingX = PADDING_X_EM * source.fontSize;
  const paddingY = PADDING_Y_EM * source.fontSize;
  const rows = parseRows(source.text);
  if (!rows.length) return { rows: [], height: paddingY * 2, paddingX, paddingY };

  const columnWidths = getColumnWidths(rows, source, paddingX);
  let y = 0;
  const laidOut = rows.map((row, rowIndex): TableRow => {
    const isHeader = source.hasHeader && rowIndex === 0;
    let x = 0;
    const cells = row.map((text, column) => {
      const width = Math.max(columnWidths[column] - paddingX * 2, 1);
      const cell = { layout: textLayoutUtils.layoutText(getCellStyle(source, text, isHeader, width)), x: x + paddingX };
      x += columnWidths[column];
      return cell;
    });
    const height = Math.max(...cells.map((cell) => cell.layout.height)) + paddingY * 2;
    const laid = { cells, y, height, isHeader };
    y += height;
    return laid;
  });

  return { rows: laidOut, height: y, paddingX, paddingY };
};

const tableLayoutUtils = {
  layoutTable,
};

export { tableLayoutUtils, type TableLayout };
