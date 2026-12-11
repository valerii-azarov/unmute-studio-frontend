import { FORMATS } from '../../content/formats';
import type { Format } from '../../content/types';
import styles from './FormatCards.module.scss';

const FORMAT_LIST = Object.values(FORMATS);

type FormatCardsProps = {
  label: string;
  value: Format;
  onChange: (format: Format) => void;
};

const FormatCards = ({ label, value, onChange }: FormatCardsProps) => {
  const cards = FORMAT_LIST.map((format) => ({
    ...format,
    isActive: format.id === value,
    shapeStyle: { aspectRatio: `${format.width} / ${format.height}` },
    size: `${format.width}×${format.height}`,
  }));

  return (
    <div className={styles.cards} role="radiogroup" aria-label={label}>
      {cards.map((card) => (
        <button
          key={card.id}
          type="button"
          role="radio"
          aria-checked={card.isActive}
          className={card.isActive ? styles.cardActive : styles.card}
          onClick={() => onChange(card.id)}
        >
          <span className={styles.preview} aria-hidden="true">
            <span className={styles.shape} style={card.shapeStyle} />
          </span>
          <span className={styles.label}>{card.label}</span>
          <span className={styles.size}>{card.size}</span>
        </button>
      ))}
    </div>
  );
};

export { FormatCards };
