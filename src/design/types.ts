import type { Format, TemplateId, Theme } from '../content/types';
import type { PhotoEdits, PhotoForm } from '../photo/photoTypes';
import type { FONT_IDS } from './fontCatalog';
import type { ICON_GROUPS, ICON_IDS } from './iconIds';
import type { PaletteId } from './palettePresets';
import type { STICKER_IDS } from './stickerIds';

type ColorToken = 'bg' | 'fg' | 'fg-2' | 'fg-3' | 'line' | 'lime' | 'on-lime' | 'outline' | 'wave';

type FontToken = (typeof FONT_IDS)[number];

type FontWeight = 400 | 500 | 600 | 700 | 800;

type TextAlign = 'left' | 'center' | 'right';

type ShapeKind = 'rect' | 'ellipse' | 'line' | 'triangle' | 'polygon' | 'star' | 'arrow' | 'bubble' | 'badge';

type LineDash = 'solid' | 'dashed' | 'dotted';

type TextEffect = 'shadow' | 'plate' | 'glow' | 'echo';

type TextList = 'bullet' | 'number';

type ElementBase = {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  name?: string;
  locked?: boolean;
  hidden?: boolean;
  fromTemplate?: boolean;
  groupId?: string;
  flipX?: boolean;
  flipY?: boolean;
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
  balance?: boolean;
  pretty?: boolean;
  effect?: TextEffect;
  effectColor?: ColorToken;
  effectStrength?: number;
  list?: TextList;
  curve?: number;
  photoFill?: string;
};

type BackdropBlur = 'soft' | 'medium' | 'strong';

type PhotoBackdrop = { kind: 'blur'; blur: BackdropBlur } | { kind: 'color'; color: ColorToken };

type ImageElement = ElementBase & {
  type: 'image';
  src: string;
  originalSrc?: string;
  backdrop?: PhotoBackdrop;
  isPersonInFront?: boolean;
  focusY: number;
  focusX?: number;
  zoom?: number;
  fit: 'cover' | 'contain';
  cornerRadius: number;
  edits?: PhotoEdits;
  form?: PhotoForm;
  isFrame?: boolean;
  collage?: CollageCell;
  isPanorama?: boolean;
};

type CollageLayout =
  | 'columns2'
  | 'rows2'
  | 'feature3'
  | 'featureTop3'
  | 'columns3'
  | 'rows3'
  | 'grid4'
  | 'columns4'
  | 'mosaic5'
  | 'grid6'
  | 'grid9';

type CollageCell = {
  layout: CollageLayout;
  index: number;
  gap: number;
};

type ShapeElement = ElementBase & {
  type: 'shape';
  shape: ShapeKind;
  fill: ColorToken | null;
  stroke: ColorToken | null;
  strokeWidth: number;
  cornerRadius: number;
  sides?: number;
  dash?: LineDash;
  arrowStart?: boolean;
  arrowEnd?: boolean;
  bend?: number;
};

type BrandElement = ElementBase & {
  type: 'brand';
  color: ColorToken;
} & (
    | { brand: 'logo' }
    | { brand: 'mic' }
    | { brand: 'arrow' }
    | { brand: 'soundWave'; bars: number }
    | { brand: 'scribbleCircle' }
    | { brand: 'scribbleUnderline' }
    | { brand: 'curlyArrow' }
    | { brand: 'corners' }
    | { brand: 'equalizer' }
  );

type BrandKind = BrandElement['brand'];

type QrElement = ElementBase & {
  type: 'qr';
  value: string;
  color: ColorToken;
  background: ColorToken | null;
};

type TableElement = ElementBase & {
  type: 'table';
  text: string;
  fontSize: number;
  color: ColorToken;
  lineColor: ColorToken;
  hasHeader: boolean;
};

type StickerId = (typeof STICKER_IDS)[number];

type StickerElement = ElementBase & {
  type: 'sticker';
  sticker: StickerId;
  color: ColorToken;
  text?: string;
  textColor?: ColorToken;
};

type IconId = (typeof ICON_IDS)[number];

type IconGroup = (typeof ICON_GROUPS)[number];

type IconElement = ElementBase & {
  type: 'icon';
  icon: IconId;
  color: ColorToken;
  strokeWidth: number;
};

type DesignElement =
  TextElement | ImageElement | ShapeElement | BrandElement | QrElement | TableElement | StickerElement | IconElement;

type ElementPatch = Partial<Omit<TextElement, 'id' | 'type'>> &
  Partial<Omit<ImageElement, 'id' | 'type'>> &
  Partial<Omit<ShapeElement, 'id' | 'type' | 'fill'>> &
  Partial<Omit<QrElement, 'id' | 'type' | 'value' | 'background'>> &
  Partial<Omit<TableElement, 'id' | 'type'>> &
  Partial<Omit<StickerElement, 'id' | 'type'>> &
  Partial<Omit<IconElement, 'id' | 'type'>> & {
    fill?: ColorToken | null;
    value?: string;
    background?: ColorToken | null;
  };

type ElementUpdate = {
  id: string;
  patch: ElementPatch;
};

type PatternId = 'dots' | 'grid' | 'lines' | 'stripes' | 'checker' | 'plus' | 'waves' | 'zigzag' | 'grain';

type BackgroundPattern = {
  id: PatternId;
  color: ColorToken;
  size: number;
  opacity: number;
};

type GradientKind = 'linear' | 'radial';

type BackgroundGradient = {
  kind: GradientKind;
  to: ColorToken;
  angle: number;
};

type DesignDocument = {
  template: TemplateId;
  format: Format;
  theme: Theme;
  background: ColorToken;
  backgroundPattern?: BackgroundPattern;
  backgroundGradient?: BackgroundGradient;
  paletteId?: PaletteId;
  elements: DesignElement[];
  pageCount?: number;
};

type Palette = Record<ColorToken, string>;

type DesignSummary = {
  id: string;
  title: string;
  template: TemplateId;
  format: Format;
  theme: Theme;
  preview: string | null;
  createdAt: number | null;
  updatedAt: number | null;
  isLocalOnly?: boolean;
};

type UserTemplate = {
  id: string;
  title: string;
  format: Format;
  theme: Theme;
  preview: string | null;
  createdAt: number | null;
  document: DesignDocument;
};

type DesignRecord = DesignSummary & {
  revision: string;
  document: DesignDocument;
};

type DesignSession = {
  uid: string;
  designId: string;
  title: string;
  isPersisted: boolean;
  remoteRevision: string | null;
  pendingSync: boolean;
};

type SaveStatus = 'saved' | 'saving' | 'offline' | 'error' | 'device';

type CloudAccess = 'allowed' | 'blocked' | 'unknown';

export type {
  CloudAccess,
  BackdropBlur,
  BackgroundPattern,
  BrandElement,
  BrandKind,
  CollageCell,
  CollageLayout,
  ColorToken,
  DesignDocument,
  DesignElement,
  DesignRecord,
  DesignSession,
  DesignSummary,
  ElementPatch,
  ElementUpdate,
  FontToken,
  FontWeight,
  ImageElement,
  LineDash,
  StickerElement,
  StickerId,
  IconElement,
  IconId,
  IconGroup,
  PatternId,
  BackgroundGradient,
  GradientKind,
  Palette,
  PhotoBackdrop,
  QrElement,
  SaveStatus,
  ShapeElement,
  ShapeKind,
  TableElement,
  TextAlign,
  TextEffect,
  TextElement,
  TextList,
  UserTemplate,
};
