import { FORMATS } from './formats';
import { TEMPLATES } from './templates';
import type { Format, TemplateId, Theme } from './types';

const TEMPLATE_IDS: TemplateId[] = TEMPLATES.map((template) => template.id);

const FORMAT_IDS = Object.keys(FORMATS) as Format[];

const THEME_IDS: Theme[] = ['dark', 'light'];

const isTemplateId = (value: unknown): value is TemplateId => TEMPLATE_IDS.some((id) => id === value);

const isFormat = (value: unknown): value is Format => FORMAT_IDS.some((id) => id === value);

const isTheme = (value: unknown): value is Theme => THEME_IDS.some((id) => id === value);

export { FORMAT_IDS, TEMPLATE_IDS, THEME_IDS, isFormat, isTemplateId, isTheme };
