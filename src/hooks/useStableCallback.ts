import { useCallback } from 'react';
import { useLatestRef } from './useLatestRef';

const useStableCallback = <Args extends unknown[], Result>(callback: (...args: Args) => Result) => {
  const callbackRef = useLatestRef(callback);
  return useCallback((...args: Args) => callbackRef.current(...args), [callbackRef]);
};

export { useStableCallback };
