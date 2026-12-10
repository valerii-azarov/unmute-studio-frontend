import { ui } from '../../content/ui';
import { ASPECTS } from '../../photo/photoPresets';
import type { AspectId } from '../../photo/photoTypes';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoCropTools.module.scss';

const STRAIGHTEN_LIMIT = 45;

type PhotoCropToolsProps = {
  aspect: AspectId;
  straighten: number;
  onAspectChange: (aspect: AspectId) => void;
  onStraightenChange: (value: number) => void;
  onStraightenCommit: () => void;
  onTurn: () => void;
  onFlip: (axis: 'x' | 'y') => void;
  onReset: () => void;
};

const PhotoCropTools = (props: PhotoCropToolsProps) => {
  const { aspect, straighten, onAspectChange, onStraightenChange, onStraightenCommit, onTurn, onFlip, onReset } = props;
  const texts = ui.photoEditor;

  return (
    <div className={styles.tools}>
      <div className={styles.block}>
        <span className={styles.label}>{texts.aspect}</span>
        <div className={styles.aspects}>
          {ASPECTS.map(({ id }) => (
            <button
              key={id}
              type="button"
              className={styles.aspect}
              aria-pressed={aspect === id}
              onClick={() => onAspectChange(id)}
            >
              {texts.aspects[id]}
            </button>
          ))}
        </div>
      </div>

      <PhotoSlider
        label={texts.straighten}
        value={straighten}
        min={-STRAIGHTEN_LIMIT}
        max={STRAIGHTEN_LIMIT}
        unit="°"
        onChange={onStraightenChange}
        onCommit={onStraightenCommit}
        onReset={() => {
          onStraightenChange(0);
          onStraightenCommit();
        }}
      />

      <div className={styles.actions}>
        <button type="button" className={styles.action} onClick={onTurn} aria-label={texts.rotate}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 12a8 8 0 1 0 2.3-5.7" />
            <path d="M4 3v4h4" />
          </svg>
          {texts.turn}
        </button>
        <button type="button" className={styles.action} onClick={() => onFlip('x')} aria-label={texts.flipX}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3v18" />
            <path d="M9 7 4 17h5zM15 7l5 10h-5z" />
          </svg>
          {texts.horizontal}
        </button>
        <button type="button" className={styles.action} onClick={() => onFlip('y')} aria-label={texts.flipY}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12h18" />
            <path d="M7 9 17 4v5zM7 15l10 5v-5z" />
          </svg>
          {texts.vertical}
        </button>
      </div>

      <button type="button" className={styles.reset} onClick={onReset}>
        {texts.resetCrop}
      </button>
    </div>
  );
};

export { PhotoCropTools };
