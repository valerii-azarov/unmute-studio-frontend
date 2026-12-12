import { Contrast, Eraser, Eye, Paintbrush, Trash2 } from 'lucide';
import { ui } from '../../content/ui';
import type { PhotoMasks } from '../../hooks/usePhotoMasks';
import { ADJUSTMENT_MAX, MASK_ADJUSTMENT_KEYS, MASK_KINDS } from '../../photo/photoPresets';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { PhotoSlider } from '../PhotoSlider/PhotoSlider';
import { photoMaskToolsUtils } from './utils/photoMaskToolsUtils';
import styles from './PhotoMaskTools.module.scss';

const BRUSH_MIN = 1;
const BRUSH_MAX = 30;
const FEATHER_MAX = 100;

type PhotoMaskToolsProps = {
  masks: PhotoMasks;
};

const PhotoMaskTools = ({ masks }: PhotoMaskToolsProps) => {
  const texts = ui.photoEditor.masks;
  const { active } = masks;
  const activeIndex = active ? masks.list.indexOf(active) : -1;
  const hasFeather = active?.kind !== 'linear';
  const isBrush = active?.kind === 'brush';
  const brushPercent = photoMaskToolsUtils.toBrushPercent(masks.brushSize);
  const items = masks.list.map((mask, index) => ({
    mask,
    number: photoMaskToolsUtils.formatNumber(index),
    icon: photoMaskToolsUtils.getKindIcon(mask.kind),
  }));

  return (
    <div className={styles.tools}>
      <section className={styles.block}>
        <h4 className={styles.title}>{texts.add}</h4>
        <div className={styles.kinds}>
          {MASK_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              className={styles.kind}
              disabled={!masks.canAdd}
              onClick={() => masks.add(kind)}
            >
              <IconGlyph node={photoMaskToolsUtils.getKindIcon(kind)} className={styles.kindIcon} />
              {texts.kinds[kind]}
            </button>
          ))}
        </div>
        <p className={styles.hint}>{masks.list.length === 0 ? texts.empty : texts.limit}</p>
      </section>

      {items.length > 0 && (
        <div className={styles.list} role="radiogroup" aria-label={texts.listLabel}>
          {items.map(({ mask, number, icon }) => (
            <button
              key={mask.id}
              type="button"
              role="radio"
              className={styles.item}
              aria-checked={mask.id === masks.activeId}
              onClick={() => masks.select(mask.id)}
            >
              <span className={styles.itemNumber}>{number}</span>
              <IconGlyph node={icon} className={styles.itemIcon} />
              <span className={styles.itemName}>{texts.kinds[mask.kind]}</span>
            </button>
          ))}
        </div>
      )}

      {active && (
        <section className={styles.block}>
          <div className={styles.activeHead}>
            <span className={styles.activeNumber}>{photoMaskToolsUtils.formatNumber(activeIndex)}</span>
            <span className={styles.activeName}>
              {texts.itemName} — {texts.kinds[active.kind]}
            </span>
            <button
              type="button"
              className={styles.iconButton}
              onClick={() => masks.remove(active.id)}
              aria-label={texts.remove}
              title={texts.remove}
            >
              <IconGlyph node={Trash2} className={styles.icon} />
            </button>
          </div>
          <p className={styles.hint}>{texts.hints[active.kind]}</p>
          <div className={styles.toggles}>
            <button
              type="button"
              className={styles.toggle}
              aria-pressed={active.isInverted}
              onClick={() => masks.change({ isInverted: !active.isInverted }, true)}
            >
              <IconGlyph node={Contrast} className={styles.icon} />
              {texts.invert}
            </button>
            <button
              type="button"
              className={styles.toggle}
              aria-pressed={masks.isShown}
              onClick={() => masks.setIsShown(!masks.isShown)}
            >
              <IconGlyph node={Eye} className={styles.icon} />
              {texts.show}
            </button>
          </div>
          {isBrush && (
            <>
              <div className={styles.toggles} role="radiogroup" aria-label={texts.brushMode}>
                <button
                  type="button"
                  role="radio"
                  className={styles.toggle}
                  aria-checked={!masks.isErasing}
                  onClick={() => masks.setIsErasing(false)}
                >
                  <IconGlyph node={Paintbrush} className={styles.icon} />
                  {texts.paint}
                </button>
                <button
                  type="button"
                  role="radio"
                  className={styles.toggle}
                  aria-checked={masks.isErasing}
                  onClick={() => masks.setIsErasing(true)}
                >
                  <IconGlyph node={Eraser} className={styles.icon} />
                  {texts.erase}
                </button>
              </div>
              <PhotoSlider
                label={texts.brushSize}
                value={brushPercent}
                min={BRUSH_MIN}
                max={BRUSH_MAX}
                defaultValue={photoMaskToolsUtils.toBrushPercent(masks.defaultBrushSize)}
                unit="%"
                onChange={(value) => masks.setBrushSize(photoMaskToolsUtils.fromBrushPercent(value))}
                onCommit={masks.commit}
                onReset={() => masks.setBrushSize(masks.defaultBrushSize)}
              />
            </>
          )}
          {hasFeather && (
            <PhotoSlider
              label={texts.feather}
              value={active.feather}
              min={0}
              max={FEATHER_MAX}
              defaultValue={masks.defaultFeather}
              unit="%"
              onChange={(feather) => masks.change({ feather }, false)}
              onCommit={masks.commit}
              onReset={() => masks.change({ feather: masks.defaultFeather }, true)}
            />
          )}
          {isBrush && active.strokes.length > 0 && (
            <button type="button" className={styles.clear} onClick={masks.clearStrokes}>
              {texts.clearBrush}
            </button>
          )}
        </section>
      )}

      {active && (
        <section className={styles.block}>
          <h4 className={styles.title}>{texts.settingsTitle}</h4>
          <div className={styles.sliders}>
            {MASK_ADJUSTMENT_KEYS.map((key) => (
              <PhotoSlider
                key={key}
                label={ui.photoEditor.adjustments[key]}
                value={active.adjustments[key]}
                min={-ADJUSTMENT_MAX}
                max={ADJUSTMENT_MAX}
                onChange={(value) => masks.changeAdjustment(key, value)}
                onCommit={masks.commit}
                onReset={() => masks.resetAdjustment(key)}
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export { PhotoMaskTools };
