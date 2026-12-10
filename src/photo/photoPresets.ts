import type { AdjustmentGroup, AdjustmentKey, Adjustments, AspectId, PhotoEdits, PhotoTab } from './photoTypes';

type AdjustmentData = {
  key: AdjustmentKey;
  group: AdjustmentGroup;
  min: number;
};

type AspectData = {
  id: AspectId;
  ratio: number | null;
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

const PHOTO_TABS: PhotoTab[] = ['crop', 'light', 'color', 'details'];

const DEFAULT_ADJUSTMENTS = Object.fromEntries(ADJUSTMENTS.map(({ key }) => [key, 0])) as Adjustments;

const DEFAULT_EDITS: PhotoEdits = {
  crop: { x: 0, y: 0, width: 1, height: 1 },
  aspect: 'free',
  quarterTurns: 0,
  straighten: 0,
  flipX: false,
  flipY: false,
  adjustments: DEFAULT_ADJUSTMENTS,
};

export { ADJUSTMENT_MAX, ADJUSTMENTS, ASPECTS, DEFAULT_ADJUSTMENTS, DEFAULT_EDITS, PHOTO_TABS, type AdjustmentData };
