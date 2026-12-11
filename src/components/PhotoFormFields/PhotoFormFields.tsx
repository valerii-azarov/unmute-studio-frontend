import { ui } from '../../content/ui';
import type { ElementPatch } from '../../design/types';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { photoFormUtils } from '../../photo/photoFormUtils';
import type { BorderId, EffectColor, MaskId, PhotoForm, WatermarkCorner } from '../../photo/photoTypes';
import { EffectColorPicker } from '../EffectColorPicker/EffectColorPicker';
import { MaskIcon } from '../MaskIcon/MaskIcon';
import { ProMark } from '../ProMark/ProMark';
import styles from './PhotoFormFields.module.scss';

const BORDERS: BorderId[] = ['none', 'thin', 'inset', 'polaroid', 'lime'];
const CORNERS: WatermarkCorner[] = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'];

type PhotoFormFieldsProps = {
  form: PhotoForm | undefined;
  onChange: (patch: ElementPatch) => void;
};

const PhotoFormFields = ({ form, onChange }: PhotoFormFieldsProps) => {
  const texts = ui.photoEditor.form;
  const current = photoFormUtils.normalize(form);
  const access = usePlanAccess();
  const maskPlan = access.can('photoMasks') ? null : access.getRequiredPlan('photoMasks');
  const masks = photoFormUtils.MASK_ORDER.map((mask) => ({
    mask,
    label: texts.masks[mask],
    lockedPlan: photoFormUtils.LITE_MASKS.includes(mask) && current.mask !== mask ? maskPlan : null,
  }));

  const update = (patch: Partial<PhotoForm>) => {
    const next = { ...current, ...patch };
    onChange({ form: photoFormUtils.isDefault(next) ? undefined : next });
  };

  const handleMask = (mask: MaskId, isLocked: boolean) => {
    if (isLocked) access.requestUpgrade('photoMasks');
    else update({ mask });
  };

  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <span className={styles.label}>{texts.mask}</span>
        <div className={styles.masks} role="radiogroup" aria-label={texts.mask}>
          {masks.map(({ mask, label, lockedPlan }) => (
            <button
              key={mask}
              type="button"
              role="radio"
              className={styles.mask}
              data-locked={lockedPlan !== null}
              aria-checked={current.mask === mask}
              aria-label={label}
              title={label}
              onClick={() => handleMask(mask, lockedPlan !== null)}
            >
              <span className={styles.maskIcon}>
                <MaskIcon mask={mask} />
              </span>
              {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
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
