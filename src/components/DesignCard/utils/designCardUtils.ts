import { FORMATS } from '../../../content/formats';
import type { TemplateId } from '../../../content/types';
import { ui } from '../../../content/ui';

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const TEMPLATE_ORDER: TemplateId[] = ['cover', 'quote', 'event'];

const relativeFormat = new Intl.RelativeTimeFormat('uk', { numeric: 'auto' });

const formatUpdated = (updatedAt: number | null, now = Date.now()) => {
  if (!updatedAt) return '';
  const diff = now - updatedAt;
  if (diff < MINUTE) return ui.home.justNow;
  if (diff < HOUR) return relativeFormat.format(-Math.round(diff / MINUTE), 'minute');
  if (diff < DAY) return relativeFormat.format(-Math.round(diff / HOUR), 'hour');
  if (diff < 7 * DAY) return relativeFormat.format(-Math.round(diff / DAY), 'day');
  const date = new Date(updatedAt);
  const isThisYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', year: isThisYear ? undefined : 'numeric' });
};

const getMeta = (format: keyof typeof FORMATS, updatedAt: number | null) => {
  return [FORMATS[format].label, formatUpdated(updatedAt)].filter(Boolean).join(ui.designs.titleSeparator);
};

const getTemplateNumber = (template: TemplateId) => {
  return String(TEMPLATE_ORDER.indexOf(template) + 1).padStart(2, '0');
};

const designCardUtils = {
  formatUpdated,
  getMeta,
  getTemplateNumber,
};

export { designCardUtils };
