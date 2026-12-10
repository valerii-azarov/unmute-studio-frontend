import { ui } from '../../content/ui';
import { collageUtils } from '../../design/collageUtils';
import { elementFactory } from '../../design/elementFactory';
import type { CollageLayout } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import type { MaskId } from '../../photo/photoTypes';
import { CollageIcon } from '../CollageIcon/CollageIcon';
import { MaskIcon } from '../MaskIcon/MaskIcon';
import styles from './AddFrames.module.scss';

const FRAME_MASKS: MaskId[] = ['none', 'circle', 'arch', 'drop', 'ellipse', 'star', 'heart', 'hexagon', 'disc'];

const AddFrames = () => {
  const { document, addElement, addElements } = useDesign();
  const texts = ui.freeMode.frames;
  const maskNames = ui.photoEditor.form.masks;

  const handleFrame = (mask: MaskId) => addElement(elementFactory.createFrame(mask, document).element);

  const handleCollage = (layout: CollageLayout) => addElements(elementFactory.createCollage(layout, document));

  return (
    <>
      <div className={styles.block}>
        <span className={styles.label}>{texts.title}</span>
        <div className={styles.grid}>
          {FRAME_MASKS.map((mask) => (
            <button
              key={mask}
              type="button"
              className={styles.tile}
              aria-label={maskNames[mask]}
              title={maskNames[mask]}
              onClick={() => handleFrame(mask)}
            >
              <MaskIcon mask={mask} />
            </button>
          ))}
        </div>
      </div>
      <div className={styles.block}>
        <span className={styles.label}>{texts.collages}</span>
        <div className={styles.grid}>
          {collageUtils.LAYOUT_ORDER.map((layout) => (
            <button
              key={layout}
              type="button"
              className={styles.tile}
              aria-label={texts.layouts[layout]}
              title={texts.layouts[layout]}
              onClick={() => handleCollage(layout)}
            >
              <CollageIcon layout={layout} />
            </button>
          ))}
        </div>
        <p className={styles.hint}>{texts.dropHint}</p>
      </div>
    </>
  );
};

export { AddFrames };
