import { ui } from '../../content/ui';
import type { AlignMode } from '../../design/selectionUtils';
import styles from './AlignButtons.module.scss';

const ALIGN_ICONS: Record<AlignMode, { axis: string; bars: string }> = {
  left: { axis: 'M4 3v18', bars: 'M7 8h12M7 16h7' },
  centerX: { axis: 'M12 3v18', bars: 'M5 8h14M8 16h8' },
  right: { axis: 'M20 3v18', bars: 'M5 8h12M10 16h7' },
  top: { axis: 'M3 4h18', bars: 'M8 7v12M16 7v7' },
  centerY: { axis: 'M3 12h18', bars: 'M8 5v14M16 8v8' },
  bottom: { axis: 'M3 20h18', bars: 'M8 5v12M16 10v7' },
};

const MODES: AlignMode[] = ['left', 'centerX', 'right', 'top', 'centerY', 'bottom'];

type AlignButtonsProps = {
  label: string;
  onAlign: (mode: AlignMode) => void;
};

const AlignButtons = ({ label, onAlign }: AlignButtonsProps) => {
  const names = ui.freeMode.arrange.alignModes;

  return (
    <div className={styles.field}>
      <span className={styles.label}>{label}</span>
      <div className={styles.grid}>
        {MODES.map((mode) => (
          <button
            key={mode}
            type="button"
            className={styles.button}
            aria-label={names[mode]}
            title={names[mode]}
            onClick={() => onAlign(mode)}
          >
            <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
              <path className={styles.axis} d={ALIGN_ICONS[mode].axis} />
              <path className={styles.bars} d={ALIGN_ICONS[mode].bars} />
            </svg>
          </button>
        ))}
      </div>
    </div>
  );
};

export { AlignButtons };
