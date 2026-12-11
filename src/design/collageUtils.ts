import type { CollageLayout, DesignElement, ImageElement } from './types';

const DEFAULT_GAP = 16;
const COLLAGE_SIZE = 900;
const EDGE_EPSILON = 0.001;

type UnitRect = [number, number, number, number];

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type CollageImage = ImageElement & { collage: NonNullable<ImageElement['collage']> };

type CollageChange = {
  layout?: CollageLayout;
  gap?: number;
  cornerRadius?: number;
};

const LAYOUTS: Record<CollageLayout, UnitRect[]> = {
  columns2: [
    [0, 0, 0.5, 1],
    [0.5, 0, 0.5, 1],
  ],
  rows2: [
    [0, 0, 1, 0.5],
    [0, 0.5, 1, 0.5],
  ],
  feature3: [
    [0, 0, 0.6, 1],
    [0.6, 0, 0.4, 0.5],
    [0.6, 0.5, 0.4, 0.5],
  ],
  featureTop3: [
    [0, 0, 1, 0.6],
    [0, 0.6, 0.5, 0.4],
    [0.5, 0.6, 0.5, 0.4],
  ],
  rows3: [
    [0, 0, 1, 1 / 3],
    [0, 1 / 3, 1, 1 / 3],
    [0, 2 / 3, 1, 1 / 3],
  ],
  columns4: [
    [0, 0, 0.25, 1],
    [0.25, 0, 0.25, 1],
    [0.5, 0, 0.25, 1],
    [0.75, 0, 0.25, 1],
  ],
  mosaic5: [
    [0, 0, 0.5, 1],
    [0.5, 0, 0.25, 0.5],
    [0.75, 0, 0.25, 0.5],
    [0.5, 0.5, 0.25, 0.5],
    [0.75, 0.5, 0.25, 0.5],
  ],
  grid9: [
    [0, 0, 1 / 3, 1 / 3],
    [1 / 3, 0, 1 / 3, 1 / 3],
    [2 / 3, 0, 1 / 3, 1 / 3],
    [0, 1 / 3, 1 / 3, 1 / 3],
    [1 / 3, 1 / 3, 1 / 3, 1 / 3],
    [2 / 3, 1 / 3, 1 / 3, 1 / 3],
    [0, 2 / 3, 1 / 3, 1 / 3],
    [1 / 3, 2 / 3, 1 / 3, 1 / 3],
    [2 / 3, 2 / 3, 1 / 3, 1 / 3],
  ],
  columns3: [
    [0, 0, 1 / 3, 1],
    [1 / 3, 0, 1 / 3, 1],
    [2 / 3, 0, 1 / 3, 1],
  ],
  grid4: [
    [0, 0, 0.5, 0.5],
    [0.5, 0, 0.5, 0.5],
    [0, 0.5, 0.5, 0.5],
    [0.5, 0.5, 0.5, 0.5],
  ],
  grid6: [
    [0, 0, 1 / 3, 0.5],
    [1 / 3, 0, 1 / 3, 0.5],
    [2 / 3, 0, 1 / 3, 0.5],
    [0, 0.5, 1 / 3, 0.5],
    [1 / 3, 0.5, 1 / 3, 0.5],
    [2 / 3, 0.5, 1 / 3, 0.5],
  ],
};

const LAYOUT_ORDER: CollageLayout[] = [
  'columns2',
  'rows2',
  'feature3',
  'featureTop3',
  'columns3',
  'rows3',
  'grid4',
  'columns4',
  'mosaic5',
  'grid6',
  'grid9',
];

const LARGE_LAYOUTS: CollageLayout[] = ['grid4', 'columns4', 'mosaic5', 'grid6', 'grid9'];

const insetEdge = (unit: number, gap: number) => {
  const isInner = unit > EDGE_EPSILON && unit < 1 - EDGE_EPSILON;
  return isInner ? gap / 2 : 0;
};

const getCellRects = (layout: CollageLayout, box: Box, gap: number): Box[] => {
  return LAYOUTS[layout].map(([unitX, unitY, unitWidth, unitHeight]) => {
    const left = box.x + unitX * box.width + insetEdge(unitX, gap);
    const top = box.y + unitY * box.height + insetEdge(unitY, gap);
    const right = box.x + (unitX + unitWidth) * box.width - insetEdge(unitX + unitWidth, gap);
    const bottom = box.y + (unitY + unitHeight) * box.height - insetEdge(unitY + unitHeight, gap);
    return { x: left, y: top, width: Math.max(right - left, 1), height: Math.max(bottom - top, 1) };
  });
};

const isCollageImage = (element: DesignElement): element is CollageImage => {
  return element.type === 'image' && Boolean(element.collage);
};

const getCells = (elements: DesignElement[], groupId: string | undefined) => {
  if (!groupId) return [];
  return elements
    .filter((element): element is CollageImage => isCollageImage(element) && element.groupId === groupId)
    .sort((first, second) => first.collage.index - second.collage.index);
};

const getBounds = (cells: ImageElement[]): Box => {
  const left = Math.min(...cells.map((cell) => cell.x));
  const top = Math.min(...cells.map((cell) => cell.y));
  const right = Math.max(...cells.map((cell) => cell.x + cell.width));
  const bottom = Math.max(...cells.map((cell) => cell.y + cell.height));
  return { x: left, y: top, width: right - left, height: bottom - top };
};

const createEmptyCell = (template: CollageImage, id: string): CollageImage => ({
  ...template,
  id,
  src: '',
  edits: undefined,
  form: undefined,
  focusX: undefined,
  focusY: template.focusY,
  zoom: undefined,
});

const relayout = (elements: DesignElement[], groupId: string, change: CollageChange, createId: () => string) => {
  const cells = getCells(elements, groupId);
  if (!cells.length) return elements;

  const first = cells[0];
  const layout = change.layout ?? first.collage.layout;
  const gap = change.gap ?? first.collage.gap;
  const cornerRadius = change.cornerRadius ?? first.cornerRadius;
  const rects = getCellRects(layout, getBounds(cells), gap);
  const kept = cells.slice(0, rects.length);
  const added = rects.slice(kept.length).map(() => createEmptyCell(first, createId()));
  const removedIds = new Set(cells.slice(rects.length).map((cell) => cell.id));
  const nextCells = new Map(
    [...kept, ...added].map((cell, index) => [
      cell.id,
      { ...cell, ...rects[index], rotation: 0, cornerRadius, collage: { layout, index, gap } },
    ]),
  );
  const anchorId = kept[kept.length - 1].id;
  const result = elements
    .filter((element) => !removedIds.has(element.id))
    .map((element) => nextCells.get(element.id) ?? element);
  const anchorIndex = result.findIndex((element) => element.id === anchorId);
  result.splice(anchorIndex + 1, 0, ...added.map((cell) => nextCells.get(cell.id) ?? cell));
  return result;
};

const collageUtils = {
  DEFAULT_GAP,
  COLLAGE_SIZE,
  LAYOUTS,
  LAYOUT_ORDER,
  LARGE_LAYOUTS,
  getCellRects,
  getCells,
  isCollageImage,
  relayout,
};

export { collageUtils, type CollageImage };
