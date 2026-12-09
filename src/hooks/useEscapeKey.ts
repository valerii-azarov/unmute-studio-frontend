import { useWindowKeyDown } from './useWindowKeyDown';

const useEscapeKey = (onEscape: () => void, isEnabled = true) => {
  useWindowKeyDown((event) => {
    if (event.key === 'Escape') onEscape();
  }, isEnabled);
};

export { useEscapeKey };
