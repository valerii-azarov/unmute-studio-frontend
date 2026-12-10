import { FORMATS } from './formats';
import type { Format, Theme } from './types';
import { ui } from './ui';

const FORMAT_OPTIONS: { value: Format; label: string }[] = Object.values(FORMATS).map((format) => ({
  value: format.id,
  label: format.label,
}));

const CLASSIC_FORMAT_OPTIONS = FORMAT_OPTIONS.filter((option) => option.value !== 'square');

const THEME_OPTIONS: { value: Theme; label: string }[] = [
  { value: 'dark', label: ui.themes.dark },
  { value: 'light', label: ui.themes.light },
];

export { CLASSIC_FORMAT_OPTIONS, FORMAT_OPTIONS, THEME_OPTIONS };
