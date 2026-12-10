import { ui } from '../../content/ui';
import type { DesignFilter as Filter } from '../../screens/Home/utils/homeUtils';
import styles from './DesignFilter.module.scss';

const FILTERS: Filter[] = ['all', 'post', 'square', 'story'];

type DesignFilterProps = {
  value: Filter;
  counts: Record<Filter, number>;
  onChange: (filter: Filter) => void;
};

const DesignFilter = ({ value, counts, onChange }: DesignFilterProps) => {
  return (
    <div className={styles.filter} role="radiogroup" aria-label={ui.home.filterLabel}>
      {FILTERS.map((filter) => (
        <button
          key={filter}
          type="button"
          role="radio"
          aria-checked={value === filter}
          className={value === filter ? styles.chipActive : styles.chip}
          onClick={() => onChange(filter)}
        >
          {ui.home.filters[filter]}
          <span className={styles.count}>{counts[filter]}</span>
        </button>
      ))}
    </div>
  );
};

export { DesignFilter };
