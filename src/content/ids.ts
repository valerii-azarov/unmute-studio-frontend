import { FORMATS } from './formats';
import { TEMPLATES } from './templates';
import type { Format, TemplateId, Theme } from './types';

const TEMPLATE_IDS: TemplateId[] = TEMPLATES.map((template) => template.id);

const FORMAT_IDS = Object.keys(FORMATS) as Format[];

const THEME_IDS: Theme[] = ['dark', 'light'];

export { FORMAT_IDS, TEMPLATE_IDS, THEME_IDS };
