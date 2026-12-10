import { ui } from '../../content/ui';
import { EFFECT_COLOR_IDS, EFFECT_COLORS } from '../../photo/photoPresets';
import type { EffectColor } from '../../photo/photoTypes';
import styles from './EffectColorPicker.module.scss';

type EffectColorPickerProps = {
  label: string;
  value: EffectColor | null;
  isOptional?: boolean;
  onChange: (color: EffectColor | null) => void;
};

const EffectColorPicker = ({ label, value, isOptional = false, onChange }: EffectColorPickerProps) => {
  const texts = ui.photoEditor.effects;
  const options = EFFECT_COLOR_IDS.map((id) => ({ id, label: texts.colors[id], color: EFFECT_COLORS[id] }));

  return (
    <div className={styles.picker} role="radiogroup" aria-label={label}>
      {isOptional && (
        <button
          type="button"
          role="radio"
          className={styles.option}
          aria-checked={value === null}
          onClick={() => onChange(null)}
        >
          <span className={styles.none} aria-hidden="true" />
          {texts.none}
        </button>
      )}
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          role="radio"
          className={styles.option}
          aria-checked={value === option.id}
          onClick={() => onChange(option.id)}
        >
          <span className={styles.swatch} style={{ background: option.color }} aria-hidden="true" />
          {option.label}
        </button>
      ))}
    </div>
  );
};

export { EffectColorPicker };
