import { LOCALE } from '../../../content/locale';
import type { Format } from '../../../content/types';
import { ui } from '../../../content/ui';
import type { DesignSummary } from '../../../design/types';
import { numberUtils } from '../../../utils/numberUtils';

type DesignFilter = 'all' | Format;

type PluralForms = {
  one: string;
  few: string;
  many: string;
};

const pluralRules = new Intl.PluralRules(LOCALE);

const pluralize = (count: number, forms: PluralForms) => {
  const rule = pluralRules.select(count);
  const word = rule === 'one' ? forms.one : rule === 'few' ? forms.few : forms.many;
  return `${count} ${word}`;
};

const countByFormat = (designs: DesignSummary[], format: Format) => {
  return designs.filter((design) => design.format === format).length;
};

const getStats = (designs: DesignSummary[]) => {
  const { counts } = ui.home;
  const posts = countByFormat(designs, 'post');
  const squares = countByFormat(designs, 'square');
  const stories = countByFormat(designs, 'story');
  return [
    pluralize(designs.length, counts.designs),
    posts > 0 && pluralize(posts, counts.posts),
    squares > 0 && pluralize(squares, counts.squares),
    stories > 0 && pluralize(stories, counts.stories),
  ]
    .filter(Boolean)
    .join(ui.designs.titleSeparator);
};

const getFilterCounts = (designs: DesignSummary[]): Record<DesignFilter, number> => ({
  all: designs.length,
  post: countByFormat(designs, 'post'),
  square: countByFormat(designs, 'square'),
  story: countByFormat(designs, 'story'),
});

const applyFilter = (designs: DesignSummary[], filter: DesignFilter) => {
  return filter === 'all' ? designs : designs.filter((design) => design.format === filter);
};

const getCountLabel = (count: number) => numberUtils.toTwoDigits(count);

const homeUtils = {
  getStats,
  getFilterCounts,
  applyFilter,
  getCountLabel,
};

export { homeUtils, type DesignFilter };
