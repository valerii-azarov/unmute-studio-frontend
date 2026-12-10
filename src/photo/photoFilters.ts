import type { FilterGroup, FilterId, FilterLook } from './photoTypes';

type FilterData = {
  id: FilterId;
  group: FilterGroup;
  look: FilterLook;
};

const LIME_HUE = 78;
const FILTER_GROUPS: FilterGroup[] = ['brand', 'classic'];
const DEFAULT_FILTER_STRENGTH = 100;

const FILTERS: FilterData[] = [
  {
    id: 'unmuteLime',
    group: 'brand',
    look: {
      adjustments: { saturation: -100, contrast: 18, clarity: 10 },
      toning: { highlights: { hue: LIME_HUE, saturation: 70 }, shadows: { hue: LIME_HUE, saturation: 20 } },
    },
  },
  {
    id: 'unmuteFilm',
    group: 'brand',
    look: {
      adjustments: { contrast: -8, saturation: -14, temperature: 12, highlights: -18, grain: 45 },
      curve: [
        { x: 0, y: 0.07 },
        { x: 0.3, y: 0.29 },
        { x: 0.72, y: 0.75 },
        { x: 1, y: 0.94 },
      ],
      toning: { shadows: { hue: 180, saturation: 18 } },
    },
  },
  {
    id: 'unmuteMono',
    group: 'brand',
    look: {
      adjustments: { saturation: -100, contrast: 45, clarity: 35, blacks: -25, whites: 15 },
      curve: [
        { x: 0, y: 0 },
        { x: 0.25, y: 0.18 },
        { x: 0.75, y: 0.84 },
        { x: 1, y: 1 },
      ],
    },
  },
  {
    id: 'unmuteCinema',
    group: 'brand',
    look: {
      adjustments: { brightness: -14, contrast: 20, saturation: -18, highlights: -20, vignette: 35 },
      toning: { highlights: { hue: 35, saturation: 30 }, shadows: { hue: 195, saturation: 45 } },
    },
  },
  { id: 'warm', group: 'classic', look: { adjustments: { temperature: 32, vibrance: 15, highlights: -6 } } },
  { id: 'cool', group: 'classic', look: { adjustments: { temperature: -30, tint: 6, contrast: 6 } } },
  { id: 'vivid', group: 'classic', look: { adjustments: { vibrance: 45, saturation: 15, contrast: 15, clarity: 10 } } },
  {
    id: 'pastel',
    group: 'classic',
    look: {
      adjustments: { contrast: -25, saturation: -22, brightness: 12, shadows: 25 },
      curve: [
        { x: 0, y: 0.1 },
        { x: 1, y: 0.96 },
      ],
    },
  },
  {
    id: 'vintage',
    group: 'classic',
    look: {
      adjustments: { temperature: 18, saturation: -30, contrast: -10, vignette: 25, grain: 20 },
      curve: [
        { x: 0, y: 0.08 },
        { x: 0.5, y: 0.52 },
        { x: 1, y: 0.92 },
      ],
      toning: { highlights: { hue: 45, saturation: 25 } },
    },
  },
  {
    id: 'fade',
    group: 'classic',
    look: {
      adjustments: { contrast: -20, saturation: -15 },
      curve: [
        { x: 0, y: 0.12 },
        { x: 1, y: 1 },
      ],
    },
  },
  {
    id: 'noir',
    group: 'classic',
    look: { adjustments: { saturation: -100, brightness: -15, contrast: 30, vignette: 45 } },
  },
];

export { DEFAULT_FILTER_STRENGTH, FILTER_GROUPS, FILTERS, type FilterData };
