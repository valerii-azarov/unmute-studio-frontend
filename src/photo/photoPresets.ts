import type {
  AdjustmentGroup,
  AdjustmentKey,
  Adjustments,
  AspectId,
  CurveChannel,
  Curves,
  HslAdjustments,
  HslColor,
  HslKey,
  LevelKey,
  Levels,
  PhotoEdits,
  PhotoTab,
  Toning,
} from './photoTypes';

type AdjustmentData = {
  key: AdjustmentKey;
  group: AdjustmentGroup;
  min: number;
};

type AspectData = {
  id: AspectId;
  ratio: number | null;
};

type LevelData = {
  key: LevelKey;
  min: number;
};

type HslColorData = {
  id: HslColor;
  hue: number;
};

const ADJUSTMENT_MAX = 100;

const ADJUSTMENTS: AdjustmentData[] = [
  { key: 'brightness', group: 'light', min: -100 },
  { key: 'contrast', group: 'light', min: -100 },
  { key: 'highlights', group: 'light', min: -100 },
  { key: 'shadows', group: 'light', min: -100 },
  { key: 'whites', group: 'light', min: -100 },
  { key: 'blacks', group: 'light', min: -100 },
  { key: 'saturation', group: 'color', min: -100 },
  { key: 'vibrance', group: 'color', min: -100 },
  { key: 'temperature', group: 'color', min: -100 },
  { key: 'tint', group: 'color', min: -100 },
  { key: 'sharpness', group: 'details', min: -100 },
  { key: 'clarity', group: 'details', min: -100 },
  { key: 'blur', group: 'details', min: 0 },
  { key: 'vignette', group: 'details', min: -100 },
  { key: 'grain', group: 'details', min: 0 },
];

const ASPECTS: AspectData[] = [
  { id: 'free', ratio: null },
  { id: 'original', ratio: null },
  { id: '1:1', ratio: 1 },
  { id: '4:5', ratio: 4 / 5 },
  { id: '9:16', ratio: 9 / 16 },
  { id: '16:9', ratio: 16 / 9 },
  { id: '3:2', ratio: 3 / 2 },
];

const PHOTO_TABS: PhotoTab[] = ['crop', 'filters', 'light', 'curves', 'color', 'hsl', 'toning', 'details'];

const CURVE_CHANNELS: CurveChannel[] = ['rgb', 'red', 'green', 'blue'];

const LEVELS: LevelData[] = [
  { key: 'inputBlack', min: 0 },
  { key: 'midtones', min: -100 },
  { key: 'inputWhite', min: 0 },
  { key: 'outputBlack', min: 0 },
  { key: 'outputWhite', min: 0 },
];

const HSL_COLORS: HslColorData[] = [
  { id: 'red', hue: 0 },
  { id: 'orange', hue: 30 },
  { id: 'yellow', hue: 60 },
  { id: 'green', hue: 120 },
  { id: 'aqua', hue: 180 },
  { id: 'blue', hue: 240 },
  { id: 'purple', hue: 270 },
  { id: 'magenta', hue: 310 },
];

const HSL_KEYS: HslKey[] = ['hue', 'saturation', 'luminance'];

const TONING_HUES = [0, 30, 45, 60, 90, 150, 180, 210, 240, 270, 300, 330];

const IDENTITY_CURVE = [
  { x: 0, y: 0 },
  { x: 1, y: 1 },
];

const DEFAULT_CURVES = Object.fromEntries(CURVE_CHANNELS.map((channel) => [channel, IDENTITY_CURVE])) as Curves;

const DEFAULT_LEVELS = Object.fromEntries(LEVELS.map(({ key }) => [key, 0])) as Levels;

const DEFAULT_HSL = Object.fromEntries(
  HSL_COLORS.map(({ id }) => [id, { hue: 0, saturation: 0, luminance: 0 }]),
) as HslAdjustments;

const DEFAULT_TONING: Toning = {
  highlights: { hue: 45, saturation: 0 },
  shadows: { hue: 210, saturation: 0 },
  balance: 0,
};

const DEFAULT_ADJUSTMENTS = Object.fromEntries(ADJUSTMENTS.map(({ key }) => [key, 0])) as Adjustments;

const DEFAULT_EDITS: PhotoEdits = {
  crop: { x: 0, y: 0, width: 1, height: 1 },
  aspect: 'free',
  quarterTurns: 0,
  straighten: 0,
  flipX: false,
  flipY: false,
  adjustments: DEFAULT_ADJUSTMENTS,
  curves: DEFAULT_CURVES,
  levels: DEFAULT_LEVELS,
  hsl: DEFAULT_HSL,
  toning: DEFAULT_TONING,
  filter: null,
};

export {
  ADJUSTMENT_MAX,
  ADJUSTMENTS,
  ASPECTS,
  CURVE_CHANNELS,
  DEFAULT_ADJUSTMENTS,
  DEFAULT_CURVES,
  DEFAULT_EDITS,
  DEFAULT_HSL,
  DEFAULT_LEVELS,
  DEFAULT_TONING,
  HSL_COLORS,
  HSL_KEYS,
  IDENTITY_CURVE,
  LEVELS,
  PHOTO_TABS,
  TONING_HUES,
  type AdjustmentData,
};
