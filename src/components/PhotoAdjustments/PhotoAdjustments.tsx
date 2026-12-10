import { ui } from '../../content/ui';
import { ADJUSTMENT_MAX, ADJUSTMENTS } from '../../photo/photoPresets';
import type { AdjustmentGroup, AdjustmentKey, Adjustments } from '../../photo/photoTypes';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoAdjustments.module.scss';

type PhotoAdjustmentsProps = {
  group: AdjustmentGroup;
  adjustments: Adjustments;
  onChange: (key: AdjustmentKey, value: number) => void;
  onCommit: () => void;
  onReset: (key: AdjustmentKey) => void;
};

const PhotoAdjustments = ({ group, adjustments, onChange, onCommit, onReset }: PhotoAdjustmentsProps) => {
  const items = ADJUSTMENTS.filter((item) => item.group === group);

  return (
    <div className={styles.list}>
      {items.map(({ key, min }) => (
        <PhotoSlider
          key={key}
          label={ui.photoEditor.adjustments[key]}
          value={adjustments[key]}
          min={min}
          max={ADJUSTMENT_MAX}
          onChange={(value) => onChange(key, value)}
          onCommit={onCommit}
          onReset={() => onReset(key)}
        />
      ))}
    </div>
  );
};

export { PhotoAdjustments };
