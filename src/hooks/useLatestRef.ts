import { useLayoutEffect, useRef } from 'react';

const useLatestRef = <T>(value: T) => {
  const ref = useRef(value);

  useLayoutEffect(() => {
    ref.current = value;
  });

  return ref;
};

export { useLatestRef };
