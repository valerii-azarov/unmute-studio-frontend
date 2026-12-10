import styles from './HueSwatches.module.scss';

type HueOption<T extends string | number> = {
  id: T;
  label: string;
  hue: number;
};

type HueSwatchesProps<T extends string | number> = {
  label: string;
  options: HueOption<T>[];
  value: T;
  changedIds?: T[];
  onChange: (id: T) => void;
};

const HueSwatches = <T extends string | number>({
  label,
  options,
  value,
  changedIds = [],
  onChange,
}: HueSwatchesProps<T>) => {
  return (
    <div className={styles.swatches} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          className={styles.swatch}
          style={{ '--hue': option.hue }}
          aria-checked={option.id === value}
          aria-label={option.label}
          title={option.label}
          data-changed={changedIds.includes(option.id)}
          onClick={() => onChange(option.id)}
        >
          <span className={styles.dot} aria-hidden="true" />
        </button>
      ))}
    </div>
  );
};

export { HueSwatches, type HueOption };
