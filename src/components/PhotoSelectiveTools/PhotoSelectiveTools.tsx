import { Pipette, Trash2 } from 'lucide';
import { ui } from '../../content/ui';
import type { PhotoGrading } from '../../hooks/usePhotoGrading';
import { ADJUSTMENT_MAX, DEFAULT_SELECTIVE_RANGE, SELECTIVE_KEYS } from '../../photo/photoPresets';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import styles from './PhotoSelectiveTools.module.scss';

const RANGE_MIN = 10;
const RANGE_MAX = 90;

type PhotoSelectiveToolsProps = {
  tools: PhotoGrading;
};

const PhotoSelectiveTools = ({ tools }: PhotoSelectiveToolsProps) => {
  const texts = ui.photoEditor.grading;
  const { selectiveColors, activeSelective, isPicking } = tools;
  const hint = isPicking ? texts.picking : selectiveColors.length === 0 ? texts.selectiveEmpty : texts.selectiveLimit;

  return (
    <section className={styles.block}>
      <h4 className={styles.title}>{texts.selectiveTitle}</h4>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.pick}
          aria-pressed={isPicking}
          disabled={!tools.canPick}
          onClick={() => tools.setIsPicking(!isPicking)}
        >
          <IconGlyph node={Pipette} className={styles.icon} />
          {texts.pick}
        </button>
        {selectiveColors.length > 0 && (
          <div className={styles.swatches} role="radiogroup" aria-label={texts.colorsLabel}>
            {selectiveColors.map((color) => (
              <button
                key={color.id}
                type="button"
                role="radio"
                className={styles.swatch}
                style={{ background: color.swatch }}
                aria-checked={color.id === activeSelective?.id}
                aria-label={`${color.hue}°`}
                onClick={() => tools.selectSelective(color.id)}
              />
            ))}
          </div>
        )}
      </div>
      <p className={styles.hint} data-active={isPicking}>
        {hint}
      </p>
      {activeSelective && (
        <div className={styles.settings}>
          {SELECTIVE_KEYS.map((key) => (
            <PhotoSlider
              key={key}
              label={texts.selectiveKeys[key]}
              value={activeSelective[key]}
              min={-ADJUSTMENT_MAX}
              max={ADJUSTMENT_MAX}
              onChange={(value) => tools.changeSelective({ [key]: value }, false)}
              onCommit={tools.commit}
              onReset={() => tools.changeSelective({ [key]: 0 }, true)}
            />
          ))}
          <PhotoSlider
            label={texts.range}
            value={activeSelective.range}
            min={RANGE_MIN}
            max={RANGE_MAX}
            defaultValue={DEFAULT_SELECTIVE_RANGE}
            unit="°"
            onChange={(range) => tools.changeSelective({ range }, false)}
            onCommit={tools.commit}
            onReset={() => tools.changeSelective({ range: DEFAULT_SELECTIVE_RANGE }, true)}
          />
          <button type="button" className={styles.remove} onClick={() => tools.removeSelective(activeSelective.id)}>
            <IconGlyph node={Trash2} className={styles.icon} />
            {texts.removeColor}
          </button>
        </div>
      )}
    </section>
  );
};

export { PhotoSelectiveTools };
