import { ui } from '../../content/ui';
import { useDesign } from '../../hooks/useDesign';
import { useLayerDrag } from '../../hooks/useLayerDrag';
import { LayerRow } from '../LayerRow/LayerRow';
import styles from './LayersPanel.module.scss';

const LayersPanel = () => {
  const { document, moveElement } = useDesign();
  const rows = [...document.elements].reverse();
  const lastIndex = rows.length - 1;
  const drag = useLayerDrag({
    rowCount: rows.length,
    onDrop: (id, targetIndex) => moveElement(id, lastIndex - targetIndex),
  });

  return (
    <section className={styles.group}>
      <h2 className={styles.title}>{ui.freeMode.layers.title}</h2>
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
