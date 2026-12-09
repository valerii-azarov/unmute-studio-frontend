import { useEffect, useState } from 'react';

const useDelayedFlag = (delayMs: number, isStarted = true) => {
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!isStarted || isDone) return;

    const timer = window.setTimeout(() => setIsDone(true), delayMs);
    return () => {
      window.clearTimeout(timer);
    };
  }, [delayMs, isStarted, isDone]);

  return isDone;
};

export { useDelayedFlag };
