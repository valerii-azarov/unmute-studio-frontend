import { ui } from '../../content/ui';
import { collageUtils, type CollageImage } from '../../design/collageUtils';
import { elementFactory } from '../../design/elementFactory';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { CollageLayout } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { CollageIcon } from '../CollageIcon/CollageIcon';
import { RangeField } from '../RangeField/RangeField';
import styles from './CollageProperties.module.scss';

type CollageChange = Parameters<typeof collageUtils.relayout>[2];

type CollagePropertiesProps = {
  cells: CollageImage[];
};

const CollageProperties = ({ cells }: CollagePropertiesProps) => {
  const { document, replaceElements, endCoalesce } = useDesign();
  const texts = ui.freeMode.frames;
  const first = cells[0];
  const groupId = first.groupId ?? '';

  const apply = (change: CollageChange, coalesceKey?: string) => {
    const elements = collageUtils.relayout(document.elements, groupId, change, elementFactory.createId);
    const selectedIds = collageUtils.getCells(elements, groupId).map((cell) => cell.id);
    replaceElements(elements, { coalesceKey, selectedIds });
  };

  const handleLayout = (layout: CollageLayout) => apply({ layout });

  return (
    <div className={styles.collage}>
      <h3 className={styles.title}>{texts.collage}</h3>
      <p className={styles.hint}>{texts.collageHint}</p>
      <div className={styles.field}>
        <span className={styles.label}>{texts.layout}</span>
        <div className={styles.layouts} role="radiogroup" aria-label={texts.layout}>
          {collageUtils.LAYOUT_ORDER.map((layout) => (
            <button
              key={layout}
              type="button"
              role="radio"
              className={styles.layout}
              aria-checked={first.collage.layout === layout}
              aria-label={texts.layouts[layout]}
              title={texts.layouts[layout]}
              onClick={() => handleLayout(layout)}
            >
              <CollageIcon layout={layout} />
            </button>
          ))}
        </div>
      </div>
      <RangeField
        label={texts.gap}
        value={first.collage.gap}
        {...PROPERTY_RANGES.collageGap}
        unit="px"
        onChange={(gap) => apply({ gap }, `collageGap:${groupId}`)}
        onCommit={endCoalesce}
      />
      <RangeField
        label={texts.cornerRadius}
        value={first.cornerRadius}
        {...PROPERTY_RANGES.cornerRadius}
        unit="px"
        onChange={(cornerRadius) => apply({ cornerRadius }, `collageRadius:${groupId}`)}
        onCommit={endCoalesce}
      />
    </div>
  );
};

export { CollageProperties };
