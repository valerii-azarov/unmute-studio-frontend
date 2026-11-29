import { useId } from 'react';
import type { FieldData } from '../../content/types';
import styles from './TextField.module.scss';

const NEAR_LIMIT_SHARE = 0.1;
const NEAR_LIMIT_MIN = 5;

type TextFieldProps = {
  field: FieldData;
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
};

const TextField = ({ field, value, onChange, onBlur }: TextFieldProps) => {
  const id = useId();
  const charsLeft = field.maxLength - value.length;
  const isNearLimit = charsLeft <= Math.max(NEAR_LIMIT_MIN, Math.round(field.maxLength * NEAR_LIMIT_SHARE));

  return (
    <div className={styles.field}>
      <div className={styles.labelRow}>
        <label className={styles.label} htmlFor={id}>
          {field.label}
        </label>
        <span className={isNearLimit ? styles.counterWarning : styles.counter}>
          {value.length}/{field.maxLength}
        </span>
      </div>
      {field.kind === 'textarea' ? (
        <textarea
          id={id}
          className={styles.input}
          value={value}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          rows={field.rows ?? 3}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
      ) : (
        <input
          id={id}
          className={styles.input}
          type="text"
          value={value}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />
      )}
      {field.hint && <p className={styles.hint}>{field.hint}</p>}
    </div>
  );
};

export { TextField };
