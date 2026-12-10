import { useId } from 'react';
import { ui } from '../../content/ui';
import { photoSliderUtils } from './utils/photoSliderUtils';
import styles from './PhotoSlider.module.scss';

type PhotoSliderProps = {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
  onCommit: () => void;
  onReset: () => void;
};

const PhotoSlider = ({ label, value, min, max, unit = '', onChange, onCommit, onReset }: PhotoSliderProps) => {
  const id = useId();
  const isChanged = value !== 0;
  const trackStyle = photoSliderUtils.getTrackStyle(value, min, max);
  const valueText = photoSliderUtils.formatValue(value, unit, min < 0);

  return (
    <div className={styles.slider} data-changed={isChanged}>
      <div className={styles.head}>
        <label className={styles.label} htmlFor={id}>
          {label}
        </label>
        <button
          type="button"
          className={styles.value}
          disabled={!isChanged}
          onClick={onReset}
          aria-label={`${ui.photoEditor.resetValue}: ${label}`}
        >
          {valueText}
        </button>
      </div>
      <div className={styles.track} style={trackStyle}>
        <span className={styles.rail} aria-hidden="true" />
        <span className={styles.fill} aria-hidden="true" />
        <input
          id={id}
          className={styles.range}
          type="range"
          min={min}
          max={max}
          step={1}
          value={value}
          onChange={(event) => onChange(Number(event.target.value))}
          onDoubleClick={onReset}
          onPointerUp={onCommit}
          onKeyUp={onCommit}
          onBlur={onCommit}
        />
      </div>
    </div>
  );
};

export { PhotoSlider };
