import styles from './Segmented.module.scss';

type SegmentedOption<T extends string> = {
  value: T;
  label: string;
};

type SegmentedProps<T extends string> = {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
};

const Segmented = <T extends string>({ label, value, options, onChange }: SegmentedProps<T>) => {
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.group} role="radiogroup" aria-label={label}>
        {options.map((option) => {
          const isActive = option.value === value;

          return (
            <button
              key={option.value}
              type="button"
              role="radio"
              aria-checked={isActive}
              className={isActive ? styles.segmentActive : styles.segment}
              onClick={() => onChange(option.value)}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export { Segmented };
