import type {
  AdjustmentGroup,
  AdjustmentKey,
  Adjustments,
  AspectId,
  CurveChannel,
  Curves,
  DecorKey,
  DuotoneId,
  EffectColor,
  HslAdjustments,
  HslColor,
  HslKey,
  LevelKey,
  Levels,
  MaskAdjustmentKey,
  MaskAdjustments,
  MaskKind,
  PhotoDecor,
  PhotoEdits,
  PhotoEffects,
  PhotoTab,
  Toning,
  ColorGrade,
  FocusMode,
  FxKey,
  LeakColor,
  PhotoFx,
  PhotoRetouch,
  RetouchKey,
  SpotKind,
  GradeRange,
  SelectiveKey,
  SkinKey,
  SkinTone,
} from './photoTypes';

type FxSliderData = {
  key: FxKey;
  min: number;
  max: number;
  unit: string;
};

type RetouchSliderData = {
  key: RetouchKey;
  min: number;
  max: number;
};

type FxGroup = 'focus' | 'tilt' | 'optics' | 'glitch' | 'halftone' | 'leak' | 'film';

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

type DuotoneData = {
  id: DuotoneId;
  shadow: string;
  highlight: string;
};

type DecorGroup = 'shadow' | 'glow' | 'outline';

type DecorSliderData = {
  key: DecorKey;
  group: DecorGroup;
  max: number;
  unit: string;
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

const PHOTO_TABS: PhotoTab[] = [
  'crop',
  'filters',
  'light',
  'curves',
  'color',
  'hsl',
  'toning',
  'details',
  'effects',
  'masks',
  'grading',
  'fx',
  'retouch',
];

const PRO_PHOTO_TABS: PhotoTab[] = ['masks', 'grading', 'fx', 'retouch'];

const SPOT_KINDS: SpotKind[] = ['heal', 'clone'];

const MAX_SPOTS = 24;

const SPOT_SIZE = { min: 1, max: 15, initial: 4 };

const RETOUCH_SLIDERS: Record<'perspective' | 'skin', RetouchSliderData[]> = {
  perspective: [
    { key: 'vertical', min: -100, max: 100 },
    { key: 'horizontal', min: -100, max: 100 },
  ],
  skin: [{ key: 'smoothing', min: 0, max: 100 }],
};

const DEFAULT_RETOUCH: PhotoRetouch = {
  vertical: 0,
  horizontal: 0,
  smoothing: 0,
  isPersonOnly: false,
  spots: [],
};

const FOCUS_MODES: FocusMode[] = ['lens', 'tiltShift', 'all'];

const LEAK_COLORS: Record<LeakColor, string> = {
  warm: '#FF8A3D',
  lime: '#C8FF3D',
  rose: '#FF4D8D',
  blue: '#3DA5FF',
};

const FX_SLIDERS: Record<FxGroup, FxSliderData[]> = {
  focus: [
    { key: 'blur', min: 0, max: 100, unit: '' },
    { key: 'bokeh', min: 0, max: 100, unit: '' },
  ],
  tilt: [
    { key: 'tiltPosition', min: 0, max: 100, unit: '%' },
    { key: 'tiltWidth', min: 5, max: 80, unit: '%' },
    { key: 'tiltAngle', min: -90, max: 90, unit: '°' },
  ],
  optics: [{ key: 'aberration', min: 0, max: 100, unit: '' }],
  glitch: [
    { key: 'glitch', min: 0, max: 100, unit: '' },
    { key: 'glitchSeed', min: 1, max: 99, unit: '' },
  ],
  halftone: [
    { key: 'halftone', min: 0, max: 100, unit: '%' },
    { key: 'halftoneSize', min: 4, max: 40, unit: '' },
  ],
  leak: [
    { key: 'leakStrength', min: 0, max: 100, unit: '%' },
    { key: 'leakAngle', min: 0, max: 359, unit: '°' },
  ],
  film: [
    { key: 'dust', min: 0, max: 100, unit: '' },
    { key: 'scratches', min: 0, max: 100, unit: '' },
  ],
};

const DEFAULT_FX: PhotoFx = {
  focusMode: 'lens',
  focusArea: { x: 0.3, y: 0.25, width: 0.4, height: 0.5 },
  leak: null,
  blur: 0,
  bokeh: 40,
  tiltPosition: 50,
  tiltWidth: 25,
  tiltAngle: 0,
  aberration: 0,
  glitch: 0,
  glitchSeed: 17,
  halftone: 0,
  halftoneSize: 12,
  leakStrength: 60,
  leakAngle: 315,
  dust: 0,
  scratches: 0,
};

const GRADE_RANGES: GradeRange[] = ['shadows', 'midtones', 'highlights'];

const DEFAULT_GRADING: ColorGrade = {
  shadows: { hue: 220, amount: 0, luminance: 0 },
  midtones: { hue: 40, amount: 0, luminance: 0 },
  highlights: { hue: 40, amount: 0, luminance: 0 },
  blending: 50,
  balance: 0,
};

const SKIN_KEYS: SkinKey[] = ['hue', 'saturation', 'uniformity'];

const DEFAULT_SKIN: SkinTone = { hue: 0, saturation: 0, uniformity: 0 };

const SELECTIVE_KEYS: SelectiveKey[] = ['hueShift', 'saturation', 'luminance'];

const DEFAULT_SELECTIVE_RANGE = 30;

const MAX_SELECTIVE_COLORS = 4;

const MASK_KINDS: MaskKind[] = ['linear', 'radial', 'brush'];

const MASK_ADJUSTMENT_KEYS: MaskAdjustmentKey[] = [
  'brightness',
  'contrast',
  'highlights',
  'shadows',
  'saturation',
  'temperature',
  'tint',
  'clarity',
];

const DEFAULT_MASK_ADJUSTMENTS: MaskAdjustments = {
  brightness: 0,
  contrast: 0,
  highlights: 0,
  shadows: 0,
  saturation: 0,
  temperature: 0,
  tint: 0,
  clarity: 0,
};

const MAX_MASKS = 4;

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

const EFFECT_COLORS: Record<EffectColor, string> = {
  lime: '#c8ff3d',
  paper: '#edebe6',
  ink: '#0a0a0b',
};

const EFFECT_COLOR_IDS: EffectColor[] = ['lime', 'paper', 'ink'];

const DUOTONES: DuotoneData[] = [
  { id: 'inkLime', shadow: '#0a0a0b', highlight: '#c8ff3d' },
  { id: 'inkPaper', shadow: '#0a0a0b', highlight: '#edebe6' },
  { id: 'greyLime', shadow: '#2a2a2e', highlight: '#c8ff3d' },
  { id: 'greyPaper', shadow: '#55555a', highlight: '#edebe6' },
  { id: 'paperInk', shadow: '#edebe6', highlight: '#0a0a0b' },
];

const DECOR_SLIDERS: DecorSliderData[] = [
  { key: 'shadowOpacity', group: 'shadow', max: 100, unit: '%' },
  { key: 'shadowBlur', group: 'shadow', max: 100, unit: '' },
  { key: 'shadowDistance', group: 'shadow', max: 100, unit: '' },
  { key: 'shadowAngle', group: 'shadow', max: 359, unit: '°' },
  { key: 'glowSize', group: 'glow', max: 80, unit: '' },
  { key: 'glowOpacity', group: 'glow', max: 100, unit: '%' },
  { key: 'outlineWidth', group: 'outline', max: 40, unit: '' },
];

const DEFAULT_EFFECTS: PhotoEffects = {
  duotone: null,
  duotoneStrength: 100,
  overlayColor: null,
  overlayOpacity: 30,
};

const DEFAULT_DECOR: PhotoDecor = {
  shadowOpacity: 0,
  shadowBlur: 30,
  shadowDistance: 20,
  shadowAngle: 90,
  glowSize: 0,
  glowOpacity: 80,
  glowColor: 'lime',
  outlineWidth: 0,
  outlineColor: 'lime',
};

const MAX_REGIONS = 6;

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
  effects: DEFAULT_EFFECTS,
  decor: DEFAULT_DECOR,
  regions: [],
  masks: [],
  grading: DEFAULT_GRADING,
  skin: DEFAULT_SKIN,
  selectiveColors: [],
  lut: null,
  fx: DEFAULT_FX,
  retouch: DEFAULT_RETOUCH,
};

export {
  ADJUSTMENT_MAX,
  ADJUSTMENTS,
  ASPECTS,
  CURVE_CHANNELS,
  DEFAULT_ADJUSTMENTS,
  DECOR_SLIDERS,
  DEFAULT_CURVES,
  DEFAULT_DECOR,
  DEFAULT_EDITS,
  DEFAULT_EFFECTS,
  DEFAULT_FX,
  DEFAULT_GRADING,
  DEFAULT_RETOUCH,
  DEFAULT_HSL,
  DEFAULT_LEVELS,
  DEFAULT_MASK_ADJUSTMENTS,
  DEFAULT_SELECTIVE_RANGE,
  DEFAULT_SKIN,
  DEFAULT_TONING,
  DUOTONES,
  EFFECT_COLOR_IDS,
  EFFECT_COLORS,
  FOCUS_MODES,
  FX_SLIDERS,
  GRADE_RANGES,
  HSL_COLORS,
  HSL_KEYS,
  IDENTITY_CURVE,
  LEAK_COLORS,
  LEVELS,
  MAX_SPOTS,
  RETOUCH_SLIDERS,
  SPOT_KINDS,
  SPOT_SIZE,
  MASK_ADJUSTMENT_KEYS,
  MASK_KINDS,
  MAX_MASKS,
  MAX_REGIONS,
  MAX_SELECTIVE_COLORS,
  PHOTO_TABS,
  PRO_PHOTO_TABS,
  SELECTIVE_KEYS,
  SKIN_KEYS,
  TONING_HUES,
  type AdjustmentData,
  type DecorGroup,
  type FxGroup,
};
