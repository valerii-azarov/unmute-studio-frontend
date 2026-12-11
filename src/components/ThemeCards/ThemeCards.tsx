import { THEME_OPTIONS } from '../../content/options';
import type { Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import styles from './ThemeCards.module.scss';

type ThemeCardsProps = {
  label: string;
  value: Theme;
  onChange: (theme: Theme) => void;
};

const ThemeCards = ({ label, value, onChange }: ThemeCardsProps) => {
  const cards = THEME_OPTIONS.map((option) => {
    const palette = designTokens.PALETTES[option.value];
    return {
      ...option,
      isActive: option.value === value,
      sampleStyle: { background: palette.bg, color: palette.fg, borderColor: palette.line },
      lineStyle: { background: palette['fg-2'] },
      accentStyle: { background: palette.lime },
    };
  });

  return (
    <div className={styles.cards} role="radiogroup" aria-label={label}>
      {cards.map((card) => (
        <button
          key={card.value}
          type="button"
          role="radio"
          aria-checked={card.isActive}
          className={card.isActive ? styles.cardActive : styles.card}
          onClick={() => onChange(card.value)}
        >
          <span className={styles.sample} style={card.sampleStyle} aria-hidden="true">
            <span className={styles.letters}>{ui.freeMode.design.themeSample}</span>
            <span className={styles.line} style={card.lineStyle} />
            <span className={styles.accent} style={card.accentStyle} />
          </span>
          <span className={styles.label}>{card.label}</span>
        </button>
      ))}
    </div>
  );
};

export { ThemeCards };
