import { domUtils } from '../utils/domUtils';
import { useWindowKeyDown } from './useWindowKeyDown';

const useDeleteShortcut = (isEnabled: boolean, onDelete: () => void) => {
  useWindowKeyDown((event) => {
    if (event.key !== 'Delete' && event.key !== 'Backspace') return;
    if (domUtils.isEditableTarget(event.target)) return;

    event.preventDefault();
    onDelete();
  }, isEnabled);
};

export { useDeleteShortcut };
