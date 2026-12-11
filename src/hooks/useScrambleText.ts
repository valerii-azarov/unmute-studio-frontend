import { useEffect, useState } from 'react';
import { deviceUtils } from '../transitions/deviceUtils';

const DURATION_MS = 360;
const DIGIT_PATTERN = /\d/;

const scramble = (text: string, progress: number) => {
  const settled = Math.floor(text.length * progress);
  return [...text]
    .map((char, index) =>
      index < settled || !DIGIT_PATTERN.test(char) ? char : String(Math.floor(Math.random() * 10)),
    )
    .join('');
};

const useScrambleText = (text: string) => {
  const [shown, setShown] = useState(text);

  useEffect(() => {
    if (deviceUtils.prefersReducedMotion()) return;

    const startedAt = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - startedAt) / DURATION_MS);
      setShown(progress === 1 ? text : scramble(text, progress));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);

  return deviceUtils.prefersReducedMotion() ? text : shown;
};

export { useScrambleText };
