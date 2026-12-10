import type { MouseEvent, PointerEvent, ReactNode } from 'react';
import { ui } from '../../content/ui';
import type { DesignElement } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { classNameUtils } from '../../utils/classNameUtils';
import { layerUtils } from '../../utils/layerUtils';
import styles from './LayerRow.module.scss';

type ToggleOptions = {
  isActive: boolean;
  label: string;
  icon: ReactNode;
  onToggle: () => void;
};

type LayerRowProps = {
  element: DesignElement;
  isDragged: boolean;
  shiftY: number;
  onDragStart: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragMove: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
};

const LayerRow = ({ element, isDragged, shiftY, onDragStart, onDragMove, onDragEnd }: LayerRowProps) => {
  const { selectedIds, select, toggleSelect, updateElement } = useDesign();
  const labels = ui.freeMode.layers;
  const isSelected = selectedIds.includes(element.id);
  const isHidden = Boolean(element.hidden);
  const isLocked = Boolean(element.locked);
  const className = classNameUtils.join(
    styles.row,
    isSelected && styles.rowSelected,
    isDragged && styles.rowDragged,
    isHidden && styles.rowHidden,
  );

  const handleSelect = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.shiftKey || event.metaKey || event.ctrlKey) return toggleSelect(element.id);

    select(element.id);
  };

  const renderToggle = ({ isActive, label, icon, onToggle }: ToggleOptions) => (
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

  const visibilityIcon = (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
      {isHidden && <path d="M4 20 20 4" />}
    </>
  );
  const lockIcon = (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d={isLocked ? 'M8 11V7a4 4 0 0 1 8 0v4' : 'M8 11V7a4 4 0 0 1 7.5-2'} />
    </>
  );

  return (
    <li className={className} style={{ transform: `translateY(${shiftY}px)` }}>
      <button
        type="button"
        className={styles.handle}
        aria-label={labels.drag}
        onPointerDown={onDragStart}
        onPointerMove={onDragMove}
        onPointerUp={onDragEnd}
        onPointerCancel={onDragEnd}
      >
        <span className={styles.grip} aria-hidden="true" />
      </button>
      <button type="button" className={styles.name} aria-pressed={isSelected} onClick={handleSelect}>
        {layerUtils.getLayerName(element)}
      </button>
      {renderToggle({
        isActive: isHidden,
        label: isHidden ? labels.show : labels.hide,
        icon: visibilityIcon,
        onToggle: () => updateElement(element.id, { hidden: !isHidden }),
      })}
      {renderToggle({
        isActive: isLocked,
        label: isLocked ? labels.unlock : labels.lock,
        icon: lockIcon,
        onToggle: () => updateElement(element.id, { locked: !isLocked }),
      })}
    </li>
  );
};

export { LayerRow };
