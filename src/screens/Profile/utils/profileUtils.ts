import type { Format } from '../../../content/types';
import { LOCALE } from '../../../content/locale';
import { ui } from '../../../content/ui';
import type { DesignSummary } from '../../../design/types';
import { numberUtils } from '../../../utils/numberUtils';

type StatKey = keyof typeof ui.profile.stats;

const STAT_KEYS: StatKey[] = ['designs', 'posts', 'squares', 'stories', 'templates'];

type ProfileStat = {
  key: StatKey;
  label: string;
  value: string;
};

const countByFormat = (designs: DesignSummary[], format: Format) => {
  return designs.filter((design) => design.format === format).length;
};

const getStats = (designs: DesignSummary[], templateCount: number): ProfileStat[] => {
  const counts: Record<StatKey, number> = {
    designs: designs.length,
    posts: countByFormat(designs, 'post'),
    squares: countByFormat(designs, 'square'),
    stories: countByFormat(designs, 'story'),
    templates: templateCount,
  };
  return STAT_KEYS.map((key) => ({ key, label: ui.profile.stats[key], value: numberUtils.toTwoDigits(counts[key]) }));
};

const getSinceLabel = (creationTime: string | undefined) => {
  const date = creationTime ? new Date(creationTime) : null;
  if (!date || Number.isNaN(date.getTime())) return null;

  const formatted = date.toLocaleDateString(LOCALE, { day: 'numeric', month: 'long', year: 'numeric' });
  return `${ui.profile.since} ${formatted}`;
};

const profileUtils = {
  getStats,
  getSinceLabel,
};

export { profileUtils };
