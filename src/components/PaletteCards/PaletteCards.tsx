import type { Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { palettePresets, type PaletteId } from '../../design/palettePresets';
import type { Palette } from '../../design/types';
import type { PlanId } from '../../subscription/planTypes';
import { ProMark } from '../ProMark/ProMark';
import styles from './PaletteCards.module.scss';

const THEMES: Theme[] = ['dark', 'light'];

type PaletteChoice = {
  theme: Theme;
  paletteId: PaletteId | null;
};

type PaletteOption = PaletteChoice & {
  key: Theme | PaletteId;
  palette: Palette;
  isFree: boolean;
};

type PaletteCardsProps = {
  label: string;
  value: PaletteChoice;
  lockedPlan: PlanId | null;
  onChange: (choice: PaletteChoice) => void;
  onLocked: () => void;
};

const OPTIONS: PaletteOption[] = [
  ...THEMES.map((theme) => ({
    key: theme,
    theme,
    paletteId: null,
    palette: designTokens.PALETTES[theme],
    isFree: true,
  })),
  ...palettePresets.PALETTE_IDS.map((paletteId) => {
    const preset = palettePresets.PALETTE_PRESETS[paletteId];
    return { key: paletteId, theme: preset.theme, paletteId, palette: preset.palette, isFree: preset.isFree };
  }),
];

const PaletteCards = ({ label, value, lockedPlan, onChange, onLocked }: PaletteCardsProps) => {
  const cards = OPTIONS.map((option) => {
    const plan = option.isFree ? null : lockedPlan;
    return {
      ...option,
      plan,
      label: ui.freeMode.design.palettes[option.key],
      isActive: option.theme === value.theme && option.paletteId === value.paletteId,
      sampleStyle: { background: option.palette.bg, color: option.palette.fg, borderColor: option.palette.line },
      lineStyle: { background: option.palette['fg-2'] },
      accentStyle: { background: option.palette.lime },
      handleClick: () => (plan ? onLocked() : onChange({ theme: option.theme, paletteId: option.paletteId })),
    };
  });

  return (
    <div className={styles.cards} role="radiogroup" aria-label={label}>
      {cards.map((card) => (
        <button
          key={card.key}
          type="button"
          role="radio"
          aria-checked={card.isActive}
          className={card.isActive ? styles.cardActive : styles.card}
          data-locked={card.plan !== null}
          onClick={card.handleClick}
        >
          <span className={styles.sample} style={card.sampleStyle} aria-hidden="true">
            <span className={styles.letters}>{ui.freeMode.design.themeSample}</span>
            <span className={styles.line} style={card.lineStyle} />
            <span className={styles.accent} style={card.accentStyle} />
          </span>
          <span className={styles.label}>{card.label}</span>
          {card.plan && <ProMark plan={card.plan} className={styles.pro} />}
        </button>
      ))}
    </div>
  );
};

export { PaletteCards, type PaletteChoice };
