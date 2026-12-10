import { ui } from '../../content/ui';
import { TONING_HUES } from '../../photo/photoPresets';
import type { Toning, ToningRange } from '../../photo/photoTypes';
import { HueSwatches } from '../HueSwatches/HueSwatches';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoToningTools.module.scss';

const RANGES: ToningRange[] = ['highlights', 'shadows'];
const SATURATION_MAX = 100;
const BALANCE_LIMIT = 100;

type PhotoToningToolsProps = {
  toning: Toning;
  onHueChange: (range: ToningRange, hue: number) => void;
  onSaturationChange: (range: ToningRange, value: number) => void;
  onBalanceChange: (value: number) => void;
  onCommit: () => void;
};

const PhotoToningTools = (props: PhotoToningToolsProps) => {
  const { toning, onHueChange, onSaturationChange, onBalanceChange, onCommit } = props;
  const texts = ui.photoEditor;
  const options = TONING_HUES.map((hue) => ({ id: hue, hue, label: `${texts.hueLabel} ${hue}°` }));

  return (
    <div className={styles.tools}>
      {RANGES.map((range) => (
        <section key={range} className={styles.range}>
          <h3 className={styles.title}>{texts.toningRanges[range]}</h3>
          <HueSwatches
            label={`${texts.toningRanges[range]}: ${texts.toningHue}`}
            options={options}
            value={toning[range].hue}
            onChange={(hue) => onHueChange(range, hue)}
          />
          <PhotoSlider
            label={texts.toningSaturation}
            value={toning[range].saturation}
            min={0}
            max={SATURATION_MAX}
            onChange={(value) => onSaturationChange(range, value)}
            onCommit={onCommit}
            onReset={() => {
              onSaturationChange(range, 0);
              onCommit();
            }}
          />
        </section>
      ))}
      <PhotoSlider
        label={texts.toningBalance}
        value={toning.balance}
        min={-BALANCE_LIMIT}
        max={BALANCE_LIMIT}
        onChange={onBalanceChange}
        onCommit={onCommit}
        onReset={() => {
          onBalanceChange(0);
          onCommit();
        }}
      />
    </div>
  );
};

export { PhotoToningTools };
