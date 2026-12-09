import { useEffect } from 'react';
import { domUtils } from '../utils/domUtils';

type HistoryShortcutsOptions = {
  isEnabled: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

const useHistoryShortcuts = ({ isEnabled, onUndo, onRedo }: HistoryShortcutsOptions) => {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return;
      if (domUtils.isEditableTarget(event.target)) return;

      const key = event.key.toLowerCase();
      const isRedo = (key === 'z' && event.shiftKey) || (key === 'y' && event.ctrlKey && !event.metaKey);
      const isUndo = key === 'z' && !event.shiftKey;
      if (!isRedo && !isUndo) return;

      event.preventDefault();
      if (isRedo) onRedo();
      else onUndo();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEnabled, onUndo, onRedo]);
};

export { useHistoryShortcuts };
