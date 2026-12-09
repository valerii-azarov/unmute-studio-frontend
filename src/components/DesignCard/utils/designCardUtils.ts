import { FORMATS } from '../../../content/formats';
import type { TemplateId } from '../../../content/types';
import { ui } from '../../../content/ui';
import { TEMPLATE_IDS } from '../../../content/ids';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const RELATIVE_DAYS_LIMIT = 7;

const relativeFormat = new Intl.RelativeTimeFormat('uk', { numeric: 'auto' });

const formatUpdated = (updatedAt: number | null, now = Date.now()) => {
  if (!updatedAt) return '';
  const elapsedMs = now - updatedAt;
  if (elapsedMs < MINUTE_MS) return ui.home.justNow;
  if (elapsedMs < HOUR_MS) return relativeFormat.format(-Math.round(elapsedMs / MINUTE_MS), 'minute');
  if (elapsedMs < DAY_MS) return relativeFormat.format(-Math.round(elapsedMs / HOUR_MS), 'hour');
  if (elapsedMs < RELATIVE_DAYS_LIMIT * DAY_MS) return relativeFormat.format(-Math.round(elapsedMs / DAY_MS), 'day');
  const date = new Date(updatedAt);
  const isThisYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString('uk-UA', { day: 'numeric', month: 'short', year: isThisYear ? undefined : 'numeric' });
};

const getMeta = (format: keyof typeof FORMATS, updatedAt: number | null) => {
  return [FORMATS[format].label, formatUpdated(updatedAt)].filter(Boolean).join(ui.designs.titleSeparator);
};

const getTemplateNumber = (template: TemplateId) => {
  return String(TEMPLATE_IDS.indexOf(template) + 1).padStart(2, '0');
};

const designCardUtils = {
  formatUpdated,
  getMeta,
  getTemplateNumber,
};

export { designCardUtils };
