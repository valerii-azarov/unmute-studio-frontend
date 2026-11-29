import { useEffect } from 'react';
import { domUtils } from '../utils/domUtils';

const useDeleteShortcut = (isEnabled: boolean, onDelete: () => void) => {
  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Delete' && event.key !== 'Backspace') return;
      if (domUtils.isEditableTarget(event.target)) return;
      event.preventDefault();
      onDelete();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEnabled, onDelete]);
};

export { useDeleteShortcut };
