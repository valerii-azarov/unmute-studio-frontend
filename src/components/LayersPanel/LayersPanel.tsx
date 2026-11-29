import { useRef, useState, type PointerEvent } from 'react';
import { ui } from '../../content/ui';
import type { DesignElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { layerUtils } from '../../utils/layerUtils';
import styles from './LayersPanel.module.scss';

type DragState = {
  id: string;
  startY: number;
  startIndex: number;
  step: number;
  offset: number;
  targetIndex: number;
};

const LayersPanel = () => {
  const { document, selectedId, select, updateElement, moveElement } = useDesign();
  const [drag, setDrag] = useState<DragState | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rows = [...document.elements].reverse();
  const labels = ui.freeMode.layers;

  const startDrag = (event: PointerEvent<HTMLButtonElement>, id: string, index: number) => {
    const row = event.currentTarget.closest('li');
    const list = listRef.current;
    if (!row || !list) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    setDrag({
      id,
      startY: event.clientY,
      startIndex: index,
      step: row.offsetHeight + gap,
      offset: 0,
      targetIndex: index,
    });
  };

  const moveDrag = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const offset = event.clientY - drag.startY;
    const targetIndex = Math.max(0, Math.min(rows.length - 1, Math.round(drag.startIndex + offset / drag.step)));
    setDrag({ ...drag, offset, targetIndex });
  };

  const endDrag = () => {
    if (!drag) return;
    if (drag.targetIndex !== drag.startIndex) moveElement(drag.id, rows.length - 1 - drag.targetIndex);
    setDrag(null);
  };

  const getShift = (index: number) => {
    if (!drag || index === drag.startIndex) return 0;
    if (drag.startIndex < drag.targetIndex && index > drag.startIndex && index <= drag.targetIndex) return -drag.step;
    if (drag.startIndex > drag.targetIndex && index < drag.startIndex && index >= drag.targetIndex) return drag.step;
    return 0;
  };

  const renderRow = (element: DesignElement, index: number) => {
    const isSelected = element.id === selectedId;
    const isDragged = drag?.id === element.id;
    const name = layerUtils.getLayerName(element);
    const className = [
      styles.row,
      isSelected && styles.rowSelected,
      isDragged && styles.rowDragged,
      element.hidden && styles.rowHidden,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <li
        key={element.id}
        className={className}
        style={{ transform: `translateY(${isDragged ? drag.offset : getShift(index)}px)` }}
      >
        <button
          type="button"
          className={styles.handle}
          aria-label={labels.drag}
          onPointerDown={(event) => startDrag(event, element.id, index)}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          <span className={styles.grip} aria-hidden="true" />
        </button>
        <button type="button" className={styles.name} aria-pressed={isSelected} onClick={() => select(element.id)}>
          {name}
        </button>
        <button
          type="button"
          className={element.hidden ? styles.toggleActive : styles.toggle}
          aria-label={element.hidden ? labels.show : labels.hide}
          title={element.hidden ? labels.show : labels.hide}
          onClick={() => updateElement(element.id, { hidden: !element.hidden })}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {element.hidden && <path d="M4 20 20 4" />}
          </svg>
        </button>
        <button
          type="button"
          className={element.locked ? styles.toggleActive : styles.toggle}
          aria-label={element.locked ? labels.unlock : labels.lock}
          title={element.locked ? labels.unlock : labels.lock}
          onClick={() => updateElement(element.id, { locked: !element.locked })}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d={element.locked ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'} />
          </svg>
        </button>
      </li>
    );
  };

  return (
    <section className={styles.group}>
      <h2 className={styles.title}>{labels.title}</h2>
      <ul ref={listRef} className={styles.list}>
        {rows.map(renderRow)}
      </ul>
    </section>
  );
};

export { LayersPanel };
