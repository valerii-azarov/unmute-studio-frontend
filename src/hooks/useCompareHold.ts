import { useEffect, type KeyboardEvent } from 'react';

const HOLD_KEYS = new Set([' ', 'Enter']);

const useCompareHold = (onHoldChange: (isHolding: boolean) => void) => {
  useEffect(() => {
    return () => onHoldChange(false);
  }, [onHoldChange]);

  const start = () => onHoldChange(true);

  const stop = () => onHoldChange(false);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!HOLD_KEYS.has(event.key)) return;

    event.preventDefault();
    if (!event.repeat) start();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLElement>) => {
    if (HOLD_KEYS.has(event.key)) stop();
  };

  return {
    onPointerDown: start,
    onPointerUp: stop,
    onPointerLeave: stop,
    onPointerCancel: stop,
    onBlur: stop,
    onKeyDown: handleKeyDown,
    onKeyUp: handleKeyUp,
    onContextMenu: (event: { preventDefault: () => void }) => event.preventDefault(),
  };
};

export { useCompareHold };
