import { useState } from 'react';
import { FORMATS } from '../../content/formats';
import { ui } from '../../content/ui';
import { collageUtils } from '../../design/collageUtils';
import { selectionUtils, type AlignMode, type DistributeAxis } from '../../design/selectionUtils';
import type { DesignElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { useTextStyleClipboard } from '../../hooks/useTextStyleClipboard';
import { AlignButtons } from '../AlignButtons/AlignButtons';
import { CollageProperties } from '../CollageProperties/CollageProperties';
import { Segmented } from '../Segmented/Segmented';
import styles from './SelectionProperties.module.scss';

type AlignTarget = 'selection' | 'page';

type TargetOption = {
  value: AlignTarget;
  label: string;
};

type SelectionPropertiesProps = {
  selection: DesignElement[];
  onDone: () => void;
};

const SelectionProperties = ({ selection, onDone }: SelectionPropertiesProps) => {
  const { document, updateElements, groupElements, ungroupElements, duplicateElements, removeElements } = useDesign();
  const { pageOffset } = useDesign();
  const textStyle = useTextStyleClipboard();
  const [alignTarget, setAlignTarget] = useState<AlignTarget>('selection');
  const texts = ui.freeMode.selection;
  const arrange = ui.freeMode.arrange;
  const props = ui.freeMode.props;
  const ids = selection.map((element) => element.id);
  const movable = selection.filter((element) => !element.locked);
  const isGroup = selectionUtils.isWholeGroup(ids, document.elements);
  const hasGroup = selection.some((element) => element.groupId);
  const isCollage = isGroup && selection.every(collageUtils.isCollageImage);
  const collageCells = isCollage ? collageUtils.getCells(document.elements, selection[0].groupId) : [];
  const canPasteStyle = textStyle.hasCopiedStyle && movable.some((element) => element.type === 'text');
  const canDistribute = movable.length >= selectionUtils.MIN_DISTRIBUTED;
  const { width, height } = FORMATS[document.format];
  const page = { x: pageOffset, y: 0, width, height };
  const title = isGroup ? texts.group : `${texts.title}: ${selection.length}`;
  const targetOptions: TargetOption[] = [
    { value: 'selection', label: arrange.relativeOptions.selection },
    { value: 'page', label: arrange.relativeOptions.page },
  ];

  const handleAlign = (mode: AlignMode) => {
    if (isGroup) return updateElements(selectionUtils.alignAsBlock(movable, mode, page));

    const frame = alignTarget === 'page' ? page : selectionUtils.getUnion(movable);
    updateElements(selectionUtils.align(movable, mode, frame));
  };

  const handleDistribute = (axis: DistributeAxis) => updateElements(selectionUtils.distribute(movable, axis));

  const handleGroupToggle = () => (hasGroup ? ungroupElements(ids) : groupElements(ids));

  return (
    <section className={styles.properties} aria-label={title}>
      <div className={styles.head}>
        <h2 className={styles.title}>{title}</h2>
        <button type="button" className={styles.done} onClick={onDone}>
          {props.done}
        </button>
      </div>

      {isCollage && <CollageProperties cells={collageCells} />}
      {isGroup && !isCollage && <p className={styles.note}>{texts.groupHint}</p>}

      {!isGroup && (
        <Segmented label={arrange.relativeTo} value={alignTarget} options={targetOptions} onChange={setAlignTarget} />
      )}
      <AlignButtons label={isGroup ? arrange.alignToPage : arrange.align} onAlign={handleAlign} />

      {!isGroup && (
        <div className={styles.field}>
          <span className={styles.label}>{arrange.distribute}</span>
          <div className={styles.pair}>
            <button
              type="button"
              className={styles.button}
              disabled={!canDistribute}
              onClick={() => handleDistribute('x')}
            >
              {arrange.distributeX}
            </button>
            <button
              type="button"
              className={styles.button}
              disabled={!canDistribute}
              onClick={() => handleDistribute('y')}
            >
              {arrange.distributeY}
            </button>
          </div>
          {!canDistribute && <p className={styles.hint}>{arrange.distributeHint}</p>}
        </div>
      )}

      {canPasteStyle && (
        <button type="button" className={styles.groupButton} onClick={() => textStyle.pasteStyle(selection)}>
          {ui.freeMode.textMore.pasteStyle}
        </button>
      )}

      <button type="button" className={styles.groupButton} onClick={handleGroupToggle}>
        {hasGroup ? texts.ungroup : texts.makeGroup}
      </button>

      <div className={styles.pair}>
        <button type="button" className={styles.button} onClick={() => duplicateElements(ids)}>
          {props.duplicate}
        </button>
        <button type="button" className={styles.danger} onClick={() => removeElements(ids)}>
          {props.remove}
        </button>
      </div>
    </section>
  );
};

export { SelectionProperties };
