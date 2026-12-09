import { FORMATS } from '../../../content/formats';
import { LOCALE } from '../../../content/locale';
import { ui } from '../../../content/ui';

const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const RELATIVE_DAYS_LIMIT = 7;

const relativeFormat = new Intl.RelativeTimeFormat(LOCALE, { numeric: 'auto' });

const formatUpdated = (updatedAt: number | null, now = Date.now()) => {
  if (!updatedAt) return '';

  const elapsedMs = now - updatedAt;
  if (elapsedMs < MINUTE_MS) return ui.home.justNow;
  if (elapsedMs < HOUR_MS) return relativeFormat.format(-Math.round(elapsedMs / MINUTE_MS), 'minute');
  if (elapsedMs < DAY_MS) return relativeFormat.format(-Math.round(elapsedMs / HOUR_MS), 'hour');
  if (elapsedMs < RELATIVE_DAYS_LIMIT * DAY_MS) return relativeFormat.format(-Math.round(elapsedMs / DAY_MS), 'day');

  const date = new Date(updatedAt);
  const isThisYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'short', year: isThisYear ? undefined : 'numeric' });
};

const getMeta = (format: keyof typeof FORMATS, updatedAt: number | null) => {
  return [FORMATS[format].label, formatUpdated(updatedAt)].filter(Boolean).join(ui.designs.titleSeparator);
};

const designCardUtils = {
  formatUpdated,
  getMeta,
};

export { designCardUtils };
