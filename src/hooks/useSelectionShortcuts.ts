import { elementFactory } from '../design/elementFactory';
import { pageUtils } from '../design/pageUtils';
import { selectionUtils } from '../design/selectionUtils';
import { clipboardUtils } from '../utils/clipboardUtils';
import { domUtils } from '../utils/domUtils';
import { useDesign } from './useDesign';
import { useTextStyleClipboard } from './useTextStyleClipboard';
import { useWindowKeyDown } from './useWindowKeyDown';

const NUDGE_PX = 1;
const NUDGE_SHIFT_PX = 10;

const ARROW_SHIFTS: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  ArrowUp: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
};

const useSelectionShortcuts = (isEnabled: boolean) => {
  const design = useDesign();
  const { document, selection, selectedIds, pageIndex, pageOffset } = design;
  const movable = selection.filter((element) => !element.locked);
  const textStyle = useTextStyleClipboard();

  const nudge = (direction: { x: number; y: number }, isLarge: boolean) => {
    const step = isLarge ? NUDGE_SHIFT_PX : NUDGE_PX;
    const updates = movable.map((element) => ({
      id: element.id,
      patch: { x: element.x + direction.x * step, y: element.y + direction.y * step },
    }));
    design.updateElements(updates, { coalesceKey: `nudge:${selectedIds.join(' ')}` });
  };

  const paste = () => {
    const elements = clipboardUtils.getElements();
    if (!elements.length) return;

    const offset = clipboardUtils.takePasteOffset();
    design.addElements(selectionUtils.copyElements(elements, { offset, createId: elementFactory.createId }));
  };

  const copy = (elements: typeof selection, isCut = false) => {
    clipboardUtils.copy(pageUtils.shiftElements(elements, -pageOffset), isCut);
  };

  const cut = () => {
    copy(movable, true);
    design.removeElements(movable.map((element) => element.id));
  };

  const toggleGroup = (isUngroup: boolean) => {
    if (isUngroup) return design.ungroupElements(selectedIds);

    design.groupElements(selectedIds);
  };

  const runCommand = (code: string, isShift: boolean) => {
    switch (code) {
      case 'KeyC':
        return copy(selection);
      case 'KeyX':
        return cut();
      case 'KeyV':
        return paste();
      case 'KeyD':
        return design.duplicateElements(selectedIds);
      case 'KeyG':
        return toggleGroup(isShift);
      case 'KeyA':
        return design.selectIds(
          document.elements
            .filter((element) => !element.locked && !element.hidden && pageUtils.isOnPage(element, pageIndex, document))
            .map((element) => element.id),
        );
    }
  };

  const handleStyleShortcut = (event: KeyboardEvent) => {
    if (event.code !== 'KeyC' && event.code !== 'KeyV') return;

    event.preventDefault();
    if (event.code === 'KeyC') return textStyle.copyStyle(selection);
    textStyle.pasteStyle(selection);
  };

  useWindowKeyDown((event) => {
    if (domUtils.isEditableTarget(event.target)) return;

    const isCommand = event.ctrlKey || event.metaKey;
    if (isCommand && event.altKey) return handleStyleShortcut(event);
    if (event.altKey) return;

    const arrow = ARROW_SHIFTS[event.key];
    const hasSelection = selection.length > 0;
    if (isCommand && ['KeyC', 'KeyX', 'KeyV', 'KeyD', 'KeyG', 'KeyA'].includes(event.code)) {
      if (!hasSelection && event.code !== 'KeyV' && event.code !== 'KeyA') return;
      event.preventDefault();
      return runCommand(event.code, event.shiftKey);
    }
    if (!hasSelection || isCommand) return;

    if (arrow) {
      event.preventDefault();
      return nudge(arrow, event.shiftKey);
    }
    if (event.key === 'Delete' || event.key === 'Backspace') {
      event.preventDefault();
      return design.removeElements(movable.map((element) => element.id));
    }
    if (event.key === 'Escape') design.select(null);
  }, isEnabled);
};

export { useSelectionShortcuts };
