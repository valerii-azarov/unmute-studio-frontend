import type Konva from 'konva';
import { textStyles } from '../../../design/textStyles';
import type { BrandKind, DesignElement, ImageElement, Palette, TextElement } from '../../../design/types';
import { photoRefUtils } from '../../../designs/photoRefUtils';
import { textEffectUtils, type TextEffectStyle } from '../../../utils/textEffectUtils';
import { textLayoutUtils, type TextColors } from '../../../utils/textLayoutUtils';

const TEXT_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right', 'middle-left', 'middle-right'];
const CORNER_ANCHORS = ['top-left', 'top-right', 'bottom-left', 'bottom-right'];
const ALL_ANCHORS = [...CORNER_ANCHORS, 'top-center', 'bottom-center', 'middle-left', 'middle-right'];
const SIDE_ANCHORS = ['middle-left', 'middle-right'];
const CORNER_ONLY_BRANDS: BrandKind[] = ['logo', 'mic', 'arrow'];
const MIN_SIZE = 8;
const MIN_TEXT_WIDTH = 40;
const SCALE_EPSILON = 0.001;
const FONT_SIZE_STEPS_PER_PX = 10;
const PHOTO_PIXELS_PER_POINT = 2;
const PHOTO_SIDE_STEP = 256;
const PHOTO_MAX_SIDE = 2048;

type Size = {
  width: number;
  height: number;
};

type Scale = {
  scaleX: number;
  scaleY: number;
};

const getTextColors = (element: TextElement, palette: Palette): TextColors => {
  const markerColor = element.effect === 'plate' ? palette[element.color] : palette.lime;
  return {
    text: palette[element.color],
    accent: palette.lime,
    onAccent: palette['on-lime'],
    mute: palette.lime,
    marker: markerColor,
    outline: element.outline ? palette[element.color] : undefined,
  };
};

const getTextEffect = (element: TextElement, palette: Palette): TextEffectStyle | null => {
  if (!element.effect) return null;

  return {
    kind: element.effect,
    color: palette[element.effectColor ?? textStyles.DEFAULT_EFFECT_COLORS[element.effect]],
    strength: element.effectStrength ?? textEffectUtils.DEFAULT_STRENGTH,
  };
};

const getAnchors = (element: DesignElement) => {
  if (element.type === 'text') return element.curve ? CORNER_ANCHORS : TEXT_ANCHORS;
  if (element.type === 'qr') return CORNER_ANCHORS;
  if (element.type === 'table') return SIDE_ANCHORS;
  if (element.type === 'brand' && CORNER_ONLY_BRANDS.includes(element.brand)) return CORNER_ANCHORS;
  if (element.type === 'shape' && element.shape === 'line') return SIDE_ANCHORS;
  return ALL_ANCHORS;
};

const keepsRatio = (element: DesignElement) => {
  if (element.type === 'image') return !element.isFrame && !element.collage;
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

const getPhotoRenderSide = (element: ImageElement) => {
  const side = Math.max(element.width, element.height) * PHOTO_PIXELS_PER_POINT;
  return Math.min(PHOTO_MAX_SIDE, Math.ceil(side / PHOTO_SIDE_STEP) * PHOTO_SIDE_STEP);
};

const canStartEditing = (element: DesignElement) => {
  if (element.locked) return false;
  if (element.type === 'text') return true;
  return element.type === 'image' && Boolean(element.src) && !photoRefUtils.isPhotoRef(element.src);
};

const elementNodeUtils = {
  getPhotoRenderSide,
  canStartEditing,
  isSideResize,
  takeScale,
  fitTextWidth,
  applyLiveTextSize,
  resizeText,
  resizeBox,
  keepsRatio,
  getTextColors,
  getTextEffect,
  getAnchors,
};

export { elementNodeUtils };
