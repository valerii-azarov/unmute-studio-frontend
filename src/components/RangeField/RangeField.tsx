import { useId } from 'react';
import styles from './RangeField.module.scss';

const PERCENT = 100;

type RangeFieldProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (value: number) => void;
  onCommit?: () => void;
};

const RangeField = ({ label, value, min, max, step = 1, unit = '', onChange, onCommit }: RangeFieldProps) => {
  const id = useId();
  const decimals = step < 1 ? (String(step).split('.')[1]?.length ?? 2) : 0;
  const fillPercent = max > min ? ((value - min) / (max - min)) * PERCENT : 0;
  const rangeStyle = { '--fill': `${fillPercent}%` };

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <span className={styles.value}>
          {value.toFixed(decimals)}
          {unit}
        </span>
      </div>
      <input
        id={id}
        className={styles.range}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={rangeStyle}
        onChange={(event) => onChange(Number(event.target.value))}
        onPointerUp={onCommit}
        onKeyUp={onCommit}
        onBlur={onCommit}
      />
    </div>
  );
};

export { RangeField };
