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

type PhotoTab = 'crop' | AdjustmentGroup;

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
  PhotoEdits,
  PhotoSize,
  PhotoTab,
  QuarterTurns,
};
