import type Konva from 'konva';
import type { DesignElement, Palette, TextElement } from '../../../design/types';
import { textLayoutUtils, type TextColors } from '../../../utils/textLayoutUtils';

const TEXT_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right'];
const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const ALL_ANCHORS = [...CORNER_ANCHORS, 'top-center', 'bottom-center', 'middle-left', 'middle-right'];
const SIDE_ANCHORS = ['middle-left', 'middle-right'];
const MIN_SIZE = 8;
const MIN_TEXT_WIDTH = 40;
const SCALE_EPSILON = 0.001;
const FONT_SIZE_STEPS_PER_PX = 10;

type Size = {
  width: number;
  height: number;
};

type Scale = {
  scaleX: number;
  scaleY: number;
};

const getTextColors = (element: TextElement, palette: Palette): TextColors => {
  return {
    text: palette[element.color],
    accent: palette.lime,
    onAccent: palette['on-lime'],
    mute: palette.lime,
    marker: palette.lime,
    outline: element.outline ? palette[element.color] : undefined,
  };
};

const getAnchors = (element: DesignElement) => {
  if (element.type === 'text') return TEXT_ANCHORS;
  if (element.type === 'brand' && element.brand !== 'soundWave') return CORNER_ANCHORS;
  if (element.type === 'shape' && element.shape === 'line') return SIDE_ANCHORS;
  return ALL_ANCHORS;
};

const keepsRatio = (element: DesignElement) => {
  return element.type !== 'shape' || element.shape === 'ellipse';
};

const isOne = (value: number) => Math.abs(value - 1) < SCALE_EPSILON;

const isSideResize = (node: Konva.Node) => isOne(node.scaleY()) && !isOne(node.scaleX());

const takeScale = (node: Konva.Node): Scale => {
  const scale = { scaleX: node.scaleX(), scaleY: node.scaleY() };
  node.scale({ x: 1, y: 1 });
  return scale;
};

const fitTextWidth = (element: TextElement, width: number): Size => {
  const fittedWidth = Math.max(MIN_TEXT_WIDTH, width);
  return { width: fittedWidth, height: textLayoutUtils.layoutText({ ...element, width: fittedWidth }).height };
};

const applyLiveTextSize = (node: Konva.Group, size: Size, previousHeight: number) => {
  const shift = (size.height - previousHeight) / 2;
  const angle = (node.rotation() * Math.PI) / 180;
  node.scaleX(1);
  node.offset({ x: size.width / 2, y: size.height / 2 });
  node.position({ x: node.x() - Math.sin(angle) * shift, y: node.y() + Math.cos(angle) * shift });
  node.findOne<Konva.Shape>('.content')?.size(size);
};

const resizeText = (element: TextElement, startWidth: number, { scaleX, scaleY }: Scale) => {
  const fontSize = Math.round(element.fontSize * scaleY * FONT_SIZE_STEPS_PER_PX) / FONT_SIZE_STEPS_PER_PX;
  const size = fitTextWidth({ ...element, fontSize }, startWidth * scaleX);
  return { size, patch: { width: size.width, fontSize } };
};

const resizeBox = (element: DesignElement, { scaleX, scaleY }: Scale) => {
  const size = {
    width: Math.max(MIN_SIZE, element.width * scaleX),
    height: Math.max(MIN_SIZE, element.height * scaleY),
  };
  return { size, patch: size };
};

const elementNodeUtils = {
  isSideResize,
  takeScale,
  fitTextWidth,
  applyLiveTextSize,
  resizeText,
  resizeBox,
  keepsRatio,
  getTextColors,
  getAnchors,
};

export { elementNodeUtils };
