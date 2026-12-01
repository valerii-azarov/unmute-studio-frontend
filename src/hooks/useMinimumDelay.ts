import { useEffect, useState } from 'react';

const useMinimumDelay = (duration: number) => {
  const [isDone, setIsDone] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setIsDone(true), duration);
    return () => {
      window.clearTimeout(timer);
    };
  }, [duration]);

  return isDone;
};

export { useMinimumDelay };
