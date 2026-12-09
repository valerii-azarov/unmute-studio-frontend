import { useEffect, type RefObject } from 'react';
import { useLatestRef } from './useLatestRef';

const useClickOutside = (ref: RefObject<HTMLElement | null>, onOutside: () => void, isEnabled = true) => {
  const onOutsideRef = useLatestRef(onOutside);

  useEffect(() => {
    if (!isEnabled) return;

    const handlePointerDown = (event: PointerEvent) => {
      const container = ref.current;
      const isInside = container !== null && event.composedPath().includes(container);
      if (!isInside) onOutsideRef.current();
    };
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [isEnabled, ref, onOutsideRef]);
};

export { useClickOutside };
