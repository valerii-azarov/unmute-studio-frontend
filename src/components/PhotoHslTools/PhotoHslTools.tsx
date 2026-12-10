import { useState } from 'react';
import { ui } from '../../content/ui';
import { HSL_COLORS, HSL_KEYS } from '../../photo/photoPresets';
import type { HslAdjustments, HslColor, HslKey } from '../../photo/photoTypes';
import { HueSwatches } from '../HueSwatches/HueSwatches';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoHslTools.module.scss';

const HSL_MIN = -100;
const HSL_MAX = 100;

type PhotoHslToolsProps = {
  hsl: HslAdjustments;
  onChange: (color: HslColor, key: HslKey, value: number) => void;
  onCommit: () => void;
  onReset: (color: HslColor, key?: HslKey) => void;
};

const PhotoHslTools = ({ hsl, onChange, onCommit, onReset }: PhotoHslToolsProps) => {
  const [color, setColor] = useState<HslColor>('orange');
  const texts = ui.photoEditor;
  const options = HSL_COLORS.map(({ id, hue }) => ({ id, hue, label: texts.hslColors[id] }));
  const changedIds = HSL_COLORS.filter(({ id }) => HSL_KEYS.some((key) => hsl[id][key] !== 0)).map(({ id }) => id);
  const isColorChanged = changedIds.includes(color);

  return (
    <div className={styles.tools}>
      <div className={styles.block}>
        <div className={styles.head}>
          <span className={styles.label}>{texts.hslColor}</span>
          <span className={styles.current}>{texts.hslColors[color]}</span>
        </div>
        <HueSwatches
          label={texts.hslColor}
          options={options}
          value={color}
          changedIds={changedIds}
          onChange={setColor}
        />
      </div>

      <div className={styles.sliders}>
        {HSL_KEYS.map((key) => (
          <PhotoSlider
            key={key}
            label={texts.hslKeys[key]}
            value={hsl[color][key]}
            min={HSL_MIN}
            max={HSL_MAX}
            onChange={(value) => onChange(color, key, value)}
            onCommit={onCommit}
            onReset={() => onReset(color, key)}
          />
        ))}
      </div>

      <button type="button" className={styles.reset} disabled={!isColorChanged} onClick={() => onReset(color)}>
        {texts.resetColor}
      </button>
    </div>
  );
};

export { PhotoHslTools };
