import { pageUtils } from '../../design/pageUtils';
import { useDesign } from '../../hooks/useDesign';
import { useLayerDrag } from '../../hooks/useLayerDrag';
import { LayerRow } from '../LayerRow/LayerRow';
import styles from './LayersPanel.module.scss';

const LayersPanel = () => {
  const { document, pageIndex, moveElement } = useDesign();
  const rows = document.elements.filter((element) => pageUtils.isOnPage(element, pageIndex, document)).reverse();
  const drag = useLayerDrag({
    rowCount: rows.length,
    onDrop: (id, targetIndex) => moveElement(id, document.elements.indexOf(rows[targetIndex])),
  });

  return (
    <section className={styles.group}>
      <ul ref={drag.listRef} className={styles.list}>
        {rows.map((element, index) => (
          <LayerRow
            key={element.id}
            element={element}
            isDragged={drag.draggedId === element.id}
            shiftY={drag.getShiftY(element.id, index)}
            onDragStart={(event) => drag.start(event, element.id, index)}
            onDragMove={drag.move}
            onDragEnd={drag.end}
          />
        ))}
      </ul>
    </section>
  );
};

export { LayersPanel };
