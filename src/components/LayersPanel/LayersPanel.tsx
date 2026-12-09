import { useRef, useState, type PointerEvent, type ReactNode } from 'react';
import { ui } from '../../content/ui';
import type { DesignElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { classNameUtils } from '../../utils/classNameUtils';
import { layerUtils } from '../../utils/layerUtils';
import { layersPanelUtils, type LayerDrag } from './utils/layersPanelUtils';
import styles from './LayersPanel.module.scss';

const LayersPanel = () => {
  const { document, selectedId, select, updateElement, moveElement } = useDesign();
  const [drag, setDrag] = useState<LayerDrag | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const rows = [...document.elements].reverse();
  const labels = ui.freeMode.layers;

  const handleDragStart = (event: PointerEvent<HTMLButtonElement>, id: string, index: number) => {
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

  const handleDragMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;
    const offset = event.clientY - drag.startY;
    setDrag({ ...drag, offset, targetIndex: layersPanelUtils.getTargetIndex(drag, offset, rows.length) });
  };

  const handleDragEnd = () => {
    if (!drag) return;
    if (drag.targetIndex !== drag.startIndex) moveElement(drag.id, rows.length - 1 - drag.targetIndex);
    setDrag(null);
  };

  const renderToggle = (isActive: boolean, label: string, onToggle: () => void, icon: ReactNode) => (
    <button
      type="button"
      className={isActive ? styles.toggleActive : styles.toggle}
      aria-label={label}
      title={label}
      onClick={onToggle}
    >
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        {icon}
      </svg>
    </button>
  );

  const renderRow = (element: DesignElement, index: number) => {
    const isSelected = element.id === selectedId;
    const isDragged = drag?.id === element.id;
    const name = layerUtils.getLayerName(element);
    const className = classNameUtils.join(
      styles.row,
      isSelected && styles.rowSelected,
      isDragged && styles.rowDragged,
      element.hidden && styles.rowHidden,
    );
    const toggleHidden = () => updateElement(element.id, { hidden: !element.hidden });
    const toggleLocked = () => updateElement(element.id, { locked: !element.locked });

    return (
      <li
        key={element.id}
        className={className}
        style={{ transform: `translateY(${isDragged ? drag.offset : layersPanelUtils.getRowShift(drag, index)}px)` }}
      >
        <button
          type="button"
          className={styles.handle}
          aria-label={labels.drag}
          onPointerDown={(event) => handleDragStart(event, element.id, index)}
          onPointerMove={handleDragMove}
          onPointerUp={handleDragEnd}
          onPointerCancel={handleDragEnd}
        >
          <span className={styles.grip} aria-hidden="true" />
        </button>
        <button type="button" className={styles.name} aria-pressed={isSelected} onClick={() => select(element.id)}>
          {name}
        </button>
        {renderToggle(
          Boolean(element.hidden),
          element.hidden ? labels.show : labels.hide,
          toggleHidden,
          <>
            <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
            <circle cx="12" cy="12" r="3" />
            {element.hidden && <path d="M4 20 20 4" />}
          </>,
        )}
        {renderToggle(
          Boolean(element.locked),
          element.locked ? labels.unlock : labels.lock,
          toggleLocked,
          <>
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d={element.locked ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'} />
          </>,
        )}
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
