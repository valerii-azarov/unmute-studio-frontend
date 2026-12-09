import { domUtils } from '../utils/domUtils';
import { useWindowKeyDown } from './useWindowKeyDown';

type HistoryShortcutsOptions = {
  isEnabled: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

const useHistoryShortcuts = ({ isEnabled, onUndo, onRedo }: HistoryShortcutsOptions) => {
  useWindowKeyDown((event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
    if (domUtils.isEditableTarget(event.target)) return;

    const key = event.key.toLowerCase();
    const isRedo = (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.metaKey);
    const isUndo = key === 'z' && !event.shiftKey;
    if (!isRedo && !isUndo) return;

    event.preventDefault();
    if (isRedo) onRedo();
    else onUndo();
  }, isEnabled);
};

export { useHistoryShortcuts };
