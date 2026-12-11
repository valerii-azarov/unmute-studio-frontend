import { ArrowDown, ArrowUp, Copy, Eye, EyeOff, Lock, LockOpen, PenLine, Trash2, type IconNode } from 'lucide';
import { useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { ui } from '../../content/ui';
import type { DesignElement, Palette } from '../../design/types';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { classNameUtils } from '../../utils/classNameUtils';
import type { PlanId } from '../../subscription/planTypes';
import { layerUtils } from '../../utils/layerUtils';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { LayerThumb } from '../LayerThumb/LayerThumb';
import { ProMark } from '../ProMark/ProMark';
import styles from './LayerRow.module.scss';

const TEXTS = ui.freeMode.layers;
const NAME_LENGTH = 40;

type RowAction = {
  key: string;
  label: string;
  icon: IconNode;
  isDisabled: boolean;
  isDanger: boolean;
  lockedPlan: PlanId | null;
  onClick: () => void;
};

type LayerRowProps = {
  element: DesignElement;
  palette: Palette;
  isDragged: boolean;
  shiftY: number;
  onMoveUp: (() => void) | null;
  onMoveDown: (() => void) | null;
  onDragStart: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragMove: (event: PointerEvent<HTMLButtonElement>) => void;
  onDragEnd: () => void;
};

const LayerRow = (props: LayerRowProps) => {
  const { element, palette, isDragged, shiftY, onMoveUp, onMoveDown, onDragStart, onDragMove, onDragEnd } = props;
  const { selectedIds, select, toggleSelect, updateElement, duplicateElements, removeElements } = useDesign();
  const access = usePlanAccess();
  const [draft, setDraft] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const rowRef = useRef<HTMLLIElement>(null);
  const isSelected = selectedIds.includes(element.id);
  const isOnlySelected = isSelected && selectedIds.length === 1;
  const isActionsOpen = isExpanded && isOnlySelected && draft === null;
  const isHidden = Boolean(element.hidden);
  const isLocked = Boolean(element.locked);
  const name = layerUtils.getLayerName(element);
  const renamePlan = access.can('layerNames') ? null : access.getRequiredPlan('layerNames');
  const rowStyle = { transform: `translateY(${shiftY}px)` };
  const className = classNameUtils.join(
    styles.row,
    isSelected && styles.rowSelected,
    isActionsOpen && styles.rowExpanded,
    isDragged && styles.rowDragged,
    isHidden && styles.rowHidden,
  );

  useClickOutside(rowRef, () => setIsExpanded(false), isExpanded);

  const handleSelect = (event: MouseEvent<HTMLButtonElement>) => {
    if (event.shiftKey || event.metaKey || event.ctrlKey) return toggleSelect(element.id);

    select(element.id);
    setIsExpanded(true);
  };

  const startRename = () => {
    if (renamePlan) return access.requestUpgrade('layerNames');

    setDraft(element.name ?? name);
  };

  const finishRename = () => {
    if (draft === null) return;

    const trimmed = draft.trim();
    const isCustom = trimmed !== '' && trimmed !== layerUtils.getAutoName(element);
    updateElement(element.id, { name: isCustom ? trimmed : undefined });
    setDraft(null);
  };

  const handleRenameSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    finishRename();
  };

  const handleRenameKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Escape') setDraft(null);
  };

  const actions: RowAction[] = [
    {
      key: 'up',
      label: TEXTS.up,
      icon: ArrowUp,
      isDisabled: !onMoveUp,
      isDanger: false,
      lockedPlan: null,
      onClick: () => onMoveUp?.(),
    },
    {
      key: 'down',
      label: TEXTS.down,
      icon: ArrowDown,
      isDisabled: !onMoveDown,
      isDanger: false,
      lockedPlan: null,
      onClick: () => onMoveDown?.(),
    },
    {
      key: 'duplicate',
      label: TEXTS.duplicate,
      icon: Copy,
      isDisabled: false,
      isDanger: false,
      lockedPlan: null,
      onClick: () => duplicateElements([element.id]),
    },
    {
      key: 'rename',
      label: TEXTS.rename,
      icon: PenLine,
      isDisabled: false,
      isDanger: false,
      lockedPlan: renamePlan,
      onClick: startRename,
    },
    {
      key: 'remove',
      label: TEXTS.remove,
      icon: Trash2,
      isDisabled: isLocked,
      isDanger: true,
      lockedPlan: null,
      onClick: () => removeElements([element.id]),
    },
  ];

  const toggles = [
    {
      key: 'visibility',
      isActive: isHidden,
      label: isHidden ? TEXTS.show : TEXTS.hide,
      icon: isHidden ? EyeOff : Eye,
      onClick: () => updateElement(element.id, { hidden: !isHidden }),
    },
    {
      key: 'lock',
      isActive: isLocked,
      label: isLocked ? TEXTS.unlock : TEXTS.lock,
      icon: isLocked ? Lock : LockOpen,
      onClick: () => updateElement(element.id, { locked: !isLocked }),
    },
  ];

  return (
    <li ref={rowRef} className={className} style={rowStyle}>
      <div className={styles.main}>
        <button
          type="button"
          className={styles.handle}
          aria-label={TEXTS.drag}
          onPointerDown={onDragStart}
          onPointerMove={onDragMove}
          onPointerUp={onDragEnd}
          onPointerCancel={onDragEnd}
        >
          <span className={styles.grip} aria-hidden="true" />
        </button>
        <LayerThumb element={element} palette={palette} />
        {draft === null ? (
          <button
            type="button"
            className={styles.name}
            aria-pressed={isSelected}
            onClick={handleSelect}
            onDoubleClick={startRename}
          >
            <span className={styles.title}>{name}</span>
            <span className={styles.kind}>{layerUtils.getLayerKind(element)}</span>
          </button>
        ) : (
          <form className={styles.renameForm} onSubmit={handleRenameSubmit}>
            <input
              className={styles.renameInput}
              value={draft}
              maxLength={NAME_LENGTH}
              aria-label={TEXTS.renameLabel}
              autoFocus
              onChange={(event) => setDraft(event.target.value)}
              onBlur={finishRename}
              onKeyDown={handleRenameKey}
            />
          </form>
        )}
        {toggles.map((toggle) => (
          <button
            key={toggle.key}
            type="button"
            className={toggle.isActive ? styles.toggleActive : styles.toggle}
            aria-label={toggle.label}
            title={toggle.label}
            onClick={toggle.onClick}
          >
            <IconGlyph node={toggle.icon} className={styles.icon} />
          </button>
        ))}
      </div>
      {isActionsOpen && (
        <div className={styles.actions}>
          {actions.map((action) => (
            <button
              key={action.key}
              type="button"
              className={action.isDanger ? styles.actionDanger : styles.action}
              disabled={action.isDisabled}
              data-locked={action.lockedPlan !== null}
              onClick={action.onClick}
            >
              <IconGlyph node={action.icon} className={styles.actionIcon} />
              <span className={styles.actionLabel}>{action.label}</span>
              {action.lockedPlan && <ProMark plan={action.lockedPlan} className={styles.pro} />}
            </button>
          ))}
        </div>
      )}
    </li>
  );
};

export { LayerRow };
