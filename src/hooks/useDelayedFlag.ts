import { useEffect, useState } from 'react';

const useDelayedFlag = (duration: number, isStarted = true) => {
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    if (!isStarted || isDone) return;
    const timer = window.setTimeout(() => setIsDone(true), duration);
    return () => {
      window.clearTimeout(timer);
    };
  }, [duration, isStarted, isDone]);

  return isDone;
};

export { useDelayedFlag };
