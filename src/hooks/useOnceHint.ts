import { useState } from 'react';
import { storageUtils } from '../utils/storageUtils';

const SEEN_VALUE = '1';
const KEY_PREFIX = 'unmute-studio:hint:';

const useOnceHint = (name: string) => {
  const key = `${KEY_PREFIX}${name}`;
  const [isVisible, setIsVisible] = useState(() => storageUtils.readItem(localStorage, key) !== SEEN_VALUE);

  const dismiss = () => {
    storageUtils.writeItem(localStorage, key, SEEN_VALUE);
    setIsVisible(false);
  };

  return { isVisible, dismiss };
};

export { useOnceHint };
