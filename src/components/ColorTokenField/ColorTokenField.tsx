import { ui } from '../../content/ui';
import type { ColorToken, Palette } from '../../design/types';
import styles from './ColorTokenField.module.scss';

const DEFAULT_TOKENS: ColorToken[] = ['fg', 'fg-2', 'fg-3', 'bg', 'line', 'lime'];

type ColorTokenFieldProps = {
  label: string;
  value: ColorToken | null;
  palette: Palette;
  allowNone?: boolean;
  tokens?: ColorToken[];
  onChange: (value: ColorToken | null) => void;
};

const ColorTokenField = (props: ColorTokenFieldProps) => {
  const { label, value, palette, allowNone = false, tokens = DEFAULT_TOKENS, onChange } = props;
  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.swatches} role="radiogroup" aria-label={label}>
        {allowNone && (
          <button
            type="button"
            role="radio"
            aria-checked={value === null}
            aria-label={ui.freeMode.props.none}
            title={ui.freeMode.props.none}
            className={value === null ? styles.swatchActive : styles.swatch}
            onClick={() => onChange(null)}
          >
            <span className={styles.none} />
          </button>
        )}
        {tokens.map((token) => {
          return (
            <button
              key={token}
              type="button"
              role="radio"
              aria-checked={value === token}
              aria-label={ui.freeMode.colors[token]}
              title={ui.freeMode.colors[token]}
              className={value === token ? styles.swatchActive : styles.swatch}
              onClick={() => onChange(token)}
            >
              <span className={styles.color} style={{ background: palette[token] }} />
            </button>
          );
        })}
      </div>
    </div>
  );
};

export { ColorTokenField };
