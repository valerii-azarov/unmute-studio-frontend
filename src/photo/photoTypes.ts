type AdjustmentKey =
  | 'brightness'
  | 'contrast'
  | 'highlights'
  | 'shadows'
  | 'whites'
  | 'blacks'
  | 'saturation'
  | 'vibrance'
  | 'temperature'
  | 'tint'
  | 'sharpness'
  | 'clarity'
  | 'blur'
  | 'vignette'
  | 'grain';

type AdjustmentGroup = 'light' | 'color' | 'details';

type Adjustments = Record<AdjustmentKey, number>;

type PhotoTab =
  | 'crop'
  | 'filters'
  | 'light'
  | 'curves'
  | 'color'
  | 'hsl'
  | 'toning'
  | 'details'
  | 'effects'
  | 'masks'
  | 'grading'
  | 'fx'
  | 'retouch';

type CurveChannel = 'rgb' | 'red' | 'green' | 'blue';

type CurvePoint = {
  x: number;
  y: number;
};

type Curves = Record<CurveChannel, CurvePoint[]>;

type LevelKey = 'inputBlack' | 'midtones' | 'inputWhite' | 'outputBlack' | 'outputWhite';

type Levels = Record<LevelKey, number>;

type HslColor = 'red' | 'orange' | 'yellow' | 'green' | 'aqua' | 'blue' | 'purple' | 'magenta';

type HslKey = 'hue' | 'saturation' | 'luminance';

type HslAdjustment = Record<HslKey, number>;

type HslAdjustments = Record<HslColor, HslAdjustment>;

type ToningRange = 'highlights' | 'shadows';

type ToningTone = {
  hue: number;
  saturation: number;
};

type Toning = Record<ToningRange, ToningTone> & {
  balance: number;
};

type FilterId =
  | 'unmuteLime'
  | 'unmuteFilm'
  | 'unmuteMono'
  | 'unmuteCinema'
  | 'warm'
  | 'cool'
  | 'vivid'
  | 'pastel'
  | 'vintage'
  | 'fade'
  | 'noir';

type FilterGroup = 'brand' | 'classic';

type PhotoFilter = {
  id: FilterId;
  strength: number;
};

type FilterLook = {
  adjustments: Partial<Adjustments>;
  curve?: CurvePoint[];
  toning?: Partial<Record<ToningRange, ToningTone>>;
};

type EffectColor = 'lime' | 'paper' | 'ink';

type DuotoneId = 'inkLime' | 'inkPaper' | 'greyPaper' | 'greyLime' | 'paperInk';

type PhotoEffects = {
  duotone: DuotoneId | null;
  duotoneStrength: number;
  overlayColor: EffectColor | null;
  overlayOpacity: number;
};

type DecorKey =
  'shadowOpacity' | 'shadowBlur' | 'shadowDistance' | 'shadowAngle' | 'glowSize' | 'glowOpacity' | 'outlineWidth';

type PhotoDecor = Record<DecorKey, number> & {
  glowColor: EffectColor;
  outlineColor: EffectColor;
};

type RegionKind = 'pixelate' | 'blur';

type RegionShape = 'rect' | 'ellipse';

type PhotoRegion = {
  id: string;
  kind: RegionKind;
  shape: RegionShape;
  x: number;
  y: number;
  width: number;
  height: number;
  strength: number;
};

type GradeRange = 'shadows' | 'midtones' | 'highlights';

type GradeWheel = {
  hue: number;
  amount: number;
  luminance: number;
};

type ColorGrade = Record<GradeRange, GradeWheel> & {
  blending: number;
  balance: number;
};

type SelectiveKey = 'hueShift' | 'saturation' | 'luminance';

type SelectiveColor = Record<SelectiveKey, number> & {
  id: string;
  hue: number;
  range: number;
  swatch: string;
};

type SkinKey = 'hue' | 'saturation' | 'uniformity';

type SkinTone = Record<SkinKey, number>;

type PhotoLut = {
  id: string;
  name: string;
  strength: number;
};

type SpotKind = 'heal' | 'clone';

type RetouchSpot = {
  id: string;
  kind: SpotKind;
  targetX: number;
  targetY: number;
  sourceX: number;
  sourceY: number;
  size: number;
};

type RetouchKey = 'vertical' | 'horizontal' | 'smoothing';

type PhotoRetouch = Record<RetouchKey, number> & {
  isPersonOnly: boolean;
  spots: RetouchSpot[];
};

type FocusMode = 'lens' | 'tiltShift' | 'all';

type LeakColor = 'warm' | 'lime' | 'rose' | 'blue';

type FxKey =
  | 'blur'
  | 'bokeh'
  | 'tiltPosition'
  | 'tiltWidth'
  | 'tiltAngle'
  | 'aberration'
  | 'glitch'
  | 'glitchSeed'
  | 'halftone'
  | 'halftoneSize'
  | 'leakStrength'
  | 'leakAngle'
  | 'dust'
  | 'scratches';

type PhotoFx = Record<FxKey, number> & {
  focusMode: FocusMode;
  focusArea: CropRect;
  leak: LeakColor | null;
};

type MaskKind = 'linear' | 'radial' | 'brush';

type MaskAdjustmentKey = Extract<
  AdjustmentKey,
  'brightness' | 'contrast' | 'highlights' | 'shadows' | 'saturation' | 'temperature' | 'tint' | 'clarity'
>;

type MaskAdjustments = Record<MaskAdjustmentKey, number>;

type MaskLine = {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
};

type BrushStroke = {
  size: number;
  isErasing: boolean;
  points: number[];
};

type PhotoMask = {
  id: string;
  kind: MaskKind;
  area: CropRect;
  line: MaskLine;
  feather: number;
  isInverted: boolean;
  strokes: BrushStroke[];
  adjustments: MaskAdjustments;
};

type MaskId =
  | 'none'
  | 'rounded'
  | 'circle'
  | 'ellipse'
  | 'pill'
  | 'arch'
  | 'drop'
  | 'diamond'
  | 'triangle'
  | 'star'
  | 'heart'
  | 'hexagon'
  | 'flower'
  | 'blob'
  | 'disc';

type BorderId = 'none' | 'thin' | 'inset' | 'polaroid' | 'lime';

type WatermarkCorner = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';

type PhotoFocus = {
  x: number;
  y: number;
  zoom: number;
};

type PhotoForm = {
  mask: MaskId;
  border: BorderId;
  watermark: WatermarkCorner | null;
  watermarkColor: EffectColor;
};

type AspectId = 'free' | 'original' | '1:1' | '4:5' | '9:16' | '16:9' | '3:2';

type QuarterTurns = 0 | 1 | 2 | 3;

type CropRect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type PhotoEdits = {
  crop: CropRect;
  aspect: AspectId;
  quarterTurns: QuarterTurns;
  straighten: number;
  flipX: boolean;
  flipY: boolean;
  adjustments: Adjustments;
  curves: Curves;
  levels: Levels;
  hsl: HslAdjustments;
  toning: Toning;
  filter: PhotoFilter | null;
  effects: PhotoEffects;
  decor: PhotoDecor;
  regions: PhotoRegion[];
  masks: PhotoMask[];
  grading: ColorGrade;
  skin: SkinTone;
  selectiveColors: SelectiveColor[];
  lut: PhotoLut | null;
  fx: PhotoFx;
  retouch: PhotoRetouch;
};

type PhotoStyle = Pick<
  PhotoEdits,
  'adjustments' | 'curves' | 'levels' | 'hsl' | 'toning' | 'filter' | 'effects' | 'grading' | 'skin'
>;

type SavedStyle = {
  id: string;
  name: string;
  style: PhotoStyle;
};

type PhotoSize = {
  width: number;
  height: number;
};

export type {
  AdjustmentGroup,
  AdjustmentKey,
  Adjustments,
  AspectId,
  BorderId,
  BrushStroke,
  ColorGrade,
  CropRect,
  CurveChannel,
  CurvePoint,
  Curves,
  DecorKey,
  DuotoneId,
  EffectColor,
  FilterGroup,
  FilterId,
  FilterLook,
  FocusMode,
  FxKey,
  GradeRange,
  GradeWheel,
  HslAdjustment,
  HslAdjustments,
  HslColor,
  HslKey,
  LeakColor,
  RetouchKey,
  RetouchSpot,
  SpotKind,
  LevelKey,
  Levels,
  MaskAdjustmentKey,
  MaskAdjustments,
  MaskId,
  MaskKind,
  MaskLine,
  PhotoDecor,
  PhotoEdits,
  PhotoEffects,
  PhotoFilter,
  PhotoFocus,
  PhotoForm,
  PhotoFx,
  PhotoRetouch,
  PhotoLut,
  PhotoMask,
  PhotoSize,
  PhotoStyle,
  PhotoRegion,
  PhotoTab,
  QuarterTurns,
  RegionKind,
  RegionShape,
  SavedStyle,
  SelectiveColor,
  SelectiveKey,
  SkinKey,
  SkinTone,
  Toning,
  ToningRange,
  ToningTone,
  WatermarkCorner,
};
