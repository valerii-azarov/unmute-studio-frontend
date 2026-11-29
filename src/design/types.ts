import type { Format, Theme } from '../content/types';

type ColorToken = 'bg' | 'fg' | 'fg-2' | 'fg-3' | 'line' | 'lime' | 'on-lime' | 'outline' | 'wave';

type FontToken = 'display' | 'body' | 'script';

type FontWeight = 400 | 500 | 600 | 700 | 800;

type TextAlign = 'left' | 'center' | 'right';

type ElementType = 'text' | 'image' | 'shape' | 'brand';

type ElementBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  locked?: boolean;
};

type TextElement = ElementBase & {
  type: 'text';
  text: string;
  font: FontToken;
  fontSize: number;
  fontWeight: FontWeight;
  align: TextAlign;
  color: ColorToken;
  lineHeight: number;
  letterSpacing: number;
  uppercase?: boolean;
  marker?: boolean;
  outline?: boolean;
};

type ImageElement = ElementBase & {
  type: 'image';
  src: string;
  focusY: number;
};

type ShapeElement = ElementBase & {
  type: 'shape';
  shape: 'rect' | 'ellipse' | 'line';
  fill: ColorToken;
};

type BrandElement = ElementBase & {
  type: 'brand';
  color: ColorToken;
} & ({ brand: 'logo' } | { brand: 'soundWave'; bars: number });

type DesignElement = TextElement | ImageElement | ShapeElement | BrandElement;

type ElementPatch = Partial<Omit<TextElement, 'id' | 'type'>> &
  Partial<Omit<ImageElement, 'id' | 'type'>> &
  Partial<Omit<ShapeElement, 'id' | 'type'>>;

type DesignDocument = {
  format: Format;
  theme: Theme;
  background: ColorToken;
  elements: DesignElement[];
};

type Palette = Record<ColorToken, string>;

export type {
  BrandElement,
  ColorToken,
  DesignDocument,
  DesignElement,
  ElementBase,
  ElementPatch,
  ElementType,
  FontToken,
  FontWeight,
  ImageElement,
  Palette,
  ShapeElement,
  TextAlign,
  TextElement,
};
