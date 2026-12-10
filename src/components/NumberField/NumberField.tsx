import { useId, useState, type KeyboardEvent } from 'react';
import styles from './NumberField.module.scss';

type NumberFieldProps = {
  label: string;
  value: number;
  unit?: string;
  isDisabled?: boolean;
  onCommit: (value: number) => void;
};

const NumberField = ({ label, value, unit, isDisabled = false, onCommit }: NumberFieldProps) => {
  const id = useId();
  const [draft, setDraft] = useState<string | null>(null);
  const shown = draft ?? String(Math.round(value));

  const handleBlur = () => {
    const parsed = Number.parseFloat((draft ?? '').replace(',', '.'));
    setDraft(null);
    if (Number.isFinite(parsed) && Math.round(parsed) !== Math.round(value)) onCommit(parsed);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') event.currentTarget.blur();
  };

  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.box}>
        <input
          id={id}
          className={styles.input}
          type="text"
          inputMode="decimal"
          value={shown}
          disabled={isDisabled}
          onFocus={() => setDraft(shown)}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
        />
        {unit && <span className={styles.unit}>{unit}</span>}
      </div>
    </div>
  );
};

export { NumberField };
