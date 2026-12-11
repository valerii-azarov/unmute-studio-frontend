import { ui } from '../../content/ui';
import { collageUtils, type CollageImage } from '../../design/collageUtils';
import { elementFactory } from '../../design/elementFactory';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { CollageLayout } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { CollageIcon } from '../CollageIcon/CollageIcon';
import { ProMark } from '../ProMark/ProMark';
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
  const access = usePlanAccess();
  const collagePlan = access.can('largeCollages') ? null : access.getRequiredPlan('largeCollages');
  const layouts = collageUtils.LAYOUT_ORDER.map((layout) => ({
    layout,
    label: texts.layouts[layout],
    isActive: first.collage.layout === layout,
    lockedPlan: collageUtils.LARGE_LAYOUTS.includes(layout) && first.collage.layout !== layout ? collagePlan : null,
  }));

  const apply = (change: CollageChange, coalesceKey?: string) => {
    const elements = collageUtils.relayout(document.elements, groupId, change, elementFactory.createId);
    const selectedIds = collageUtils.getCells(elements, groupId).map((cell) => cell.id);
    replaceElements(elements, { coalesceKey, selectedIds });
  };

  const handleLayout = (layout: CollageLayout, isLocked: boolean) => {
    if (isLocked) access.requestUpgrade('largeCollages');
    else apply({ layout });
  };

  return (
    <div className={styles.collage}>
      <h3 className={styles.title}>{texts.collage}</h3>
      <p className={styles.hint}>{texts.collageHint}</p>
      <div className={styles.field}>
        <span className={styles.label}>{texts.layout}</span>
        <div className={styles.layouts} role="radiogroup" aria-label={texts.layout}>
          {layouts.map(({ layout, label, isActive, lockedPlan }) => (
            <button
              key={layout}
              type="button"
              role="radio"
              className={styles.layout}
              data-locked={lockedPlan !== null}
              aria-checked={isActive}
              aria-label={label}
              title={label}
              onClick={() => handleLayout(layout, lockedPlan !== null)}
            >
              <span className={styles.layoutIcon}>
                <CollageIcon layout={layout} />
              </span>
              {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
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
