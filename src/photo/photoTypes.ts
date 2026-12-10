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

type PhotoTab = 'crop' | 'light' | 'curves' | 'color' | 'hsl' | 'toning' | 'details';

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
  CropRect,
  CurveChannel,
  CurvePoint,
  Curves,
  HslAdjustment,
  HslAdjustments,
  HslColor,
  HslKey,
  LevelKey,
  Levels,
  PhotoEdits,
  PhotoSize,
  PhotoTab,
  QuarterTurns,
  Toning,
  ToningRange,
  ToningTone,
};
