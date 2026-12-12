import { ui } from '../../content/ui';
import { useColorWheelDrag, type WheelValue } from '../../hooks/useColorWheelDrag';
import styles from './ColorWheel.module.scss';

type ColorWheelProps = {
  label: string;
  value: WheelValue;
  isActive: boolean;
  onFocus: () => void;
  onChange: (value: WheelValue, isFinal: boolean) => void;
};

const PERCENT = 100;
const HALF = 50;

const ColorWheel = ({ label, value, isActive, onFocus, onChange }: ColorWheelProps) => {
  const handlers = useColorWheelDrag({ value, onChange });
  const angle = (value.hue * Math.PI) / 180;
  const distance = (value.amount / PERCENT) * HALF;
  const puckStyle = {
    left: `${HALF + Math.cos(angle) * distance}%`,
    top: `${HALF + Math.sin(angle) * distance}%`,
  };
  const valueText = `${value.hue}° · ${value.amount}%`;

  return (
    <div className={styles.wheelField} data-active={isActive}>
      <div
        className={styles.wheel}
        role="slider"
        tabIndex={0}
        aria-label={`${ui.photoEditor.grading.wheelLabel}: ${label}`}
        aria-valuemin={0}
        aria-valuemax={PERCENT}
        aria-valuenow={value.amount}
        aria-valuetext={valueText}
        onFocus={onFocus}
        {...handlers}
      >
        <span className={styles.center} aria-hidden="true" />
        <span className={styles.puck} style={puckStyle} aria-hidden="true" />
      </div>
      <span className={styles.label}>{label}</span>
      <span className={styles.value}>{valueText}</span>
    </div>
  );
};

export { ColorWheel };
