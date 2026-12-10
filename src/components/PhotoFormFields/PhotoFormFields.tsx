import { ui } from '../../content/ui';
import type { ElementPatch } from '../../design/types';
import { photoFormUtils } from '../../photo/photoFormUtils';
import type { BorderId, EffectColor, MaskId, PhotoForm, WatermarkCorner } from '../../photo/photoTypes';
import { EffectColorPicker } from '../EffectColorPicker/EffectColorPicker';
import { MaskIcon } from '../MaskIcon/MaskIcon';
import styles from './PhotoFormFields.module.scss';

const MASKS: MaskId[] = ['none', 'circle', 'ellipse', 'arch', 'drop', 'star', 'heart', 'hexagon', 'disc'];
const BORDERS: BorderId[] = ['none', 'thin', 'inset', 'polaroid', 'lime'];
const CORNERS: WatermarkCorner[] = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'];

type PhotoFormFieldsProps = {
  form: PhotoForm | undefined;
  onChange: (patch: ElementPatch) => void;
};

const PhotoFormFields = ({ form, onChange }: PhotoFormFieldsProps) => {
  const texts = ui.photoEditor.form;
  const current = photoFormUtils.normalize(form);

  const update = (patch: Partial<PhotoForm>) => {
    const next = { ...current, ...patch };
    onChange({ form: photoFormUtils.isDefault(next) ? undefined : next });
  };

  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <span className={styles.label}>{texts.mask}</span>
        <div className={styles.masks} role="radiogroup" aria-label={texts.mask}>
          {MASKS.map((mask) => (
            <button
              key={mask}
              type="button"
              role="radio"
              className={styles.mask}
              aria-checked={current.mask === mask}
              aria-label={texts.masks[mask]}
              title={texts.masks[mask]}
              onClick={() => update({ mask })}
            >
              <MaskIcon mask={mask} />
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{texts.border}</span>
        <div className={styles.pills} role="radiogroup" aria-label={texts.border}>
          {BORDERS.map((border) => (
            <button
              key={border}
              type="button"
              role="radio"
              className={styles.pill}
              aria-checked={current.border === border}
              onClick={() => update({ border })}
            >
              {texts.borders[border]}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.field}>
        <span className={styles.label}>{texts.watermark}</span>
        <div className={styles.watermark}>
          <div className={styles.corners} role="radiogroup" aria-label={texts.watermark}>
            {CORNERS.map((corner) => (
              <button
                key={corner}
                type="button"
                role="radio"
                className={styles.corner}
                data-corner={corner}
                aria-checked={current.watermark === corner}
                aria-label={texts.corners[corner]}
                title={texts.corners[corner]}
                onClick={() => update({ watermark: current.watermark === corner ? null : corner })}
              >
                <span className={styles.cornerMark} aria-hidden="true" />
              </button>
            ))}
          </div>
          <p className={styles.hint}>{current.watermark ? texts.corners[current.watermark] : texts.watermarkHint}</p>
        </div>
        {current.watermark && (
          <EffectColorPicker
            label={texts.watermarkColor}
            value={current.watermarkColor}
            onChange={(color: EffectColor | null) => color && update({ watermarkColor: color })}
          />
        )}
      </div>
    </div>
  );
};

export { PhotoFormFields };
