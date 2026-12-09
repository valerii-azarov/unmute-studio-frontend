import { useEffect } from 'react';
import { useLatestRef } from './useLatestRef';

const useWindowKeyDown = (onKeyDown: (event: KeyboardEvent) => void, isEnabled = true) => {
  const onKeyDownRef = useLatestRef(onKeyDown);

  useEffect(() => {
    if (!isEnabled) return;

    const handleKeyDown = (event: KeyboardEvent) => onKeyDownRef.current(event);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isEnabled, onKeyDownRef]);
};

export { useWindowKeyDown };
