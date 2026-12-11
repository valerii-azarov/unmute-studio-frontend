import { domUtils } from '../utils/domUtils';
import type { CanvasView } from './useCanvasView';
import { useWindowKeyDown } from './useWindowKeyDown';

type ZoomShortcutsInput = {
  canvasView: CanvasView;
  onZoomToSelection: () => void;
};

const ACTUAL_SIZE = 1;

const getAction = (event: KeyboardEvent, isCommand: boolean) => {
  if (isCommand && (event.key === '=' || event.key === '+')) return 'in';
  if (isCommand && (event.key === '-' || event.key === '_')) return 'out';
  if ((isCommand || event.shiftKey) && event.code === 'Digit0') return 'actual';
  if (isCommand) return null;
  if (event.shiftKey && event.code === 'Digit1') return 'fit';
  if (event.shiftKey && event.code === 'Digit2') return 'selection';
  return null;
};

const useZoomShortcuts = ({ canvasView, onZoomToSelection }: ZoomShortcutsInput) => {
  useWindowKeyDown((event) => {
    if (domUtils.isEditableTarget(event.target) || event.altKey) return;

    const isCommand = event.ctrlKey || event.metaKey;
    const action = getAction(event, isCommand);
    if (!action) return;

    event.preventDefault();
    if (action === 'in') canvasView.zoomIn();
    if (action === 'out') canvasView.zoomOut();
    if (action === 'actual') canvasView.zoomTo(ACTUAL_SIZE);
    if (action === 'fit') canvasView.fit();
    if (action === 'selection') onZoomToSelection();
  });
};

export { useZoomShortcuts };
