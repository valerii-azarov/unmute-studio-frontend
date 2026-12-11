import { useEffect, useRef, type RefObject } from 'react';
import { hudTelemetryUtils } from '../components/HudTelemetry/utils/hudTelemetryUtils';

type HudCursorInput = {
  frameRef: RefObject<HTMLDivElement | null>;
  scale: number;
  idleText: string;
};

const useHudCursor = ({ frameRef, scale, idleText }: HudCursorInput) => {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const frame = frameRef.current;
    if (!frame || scale <= 0) return;

    const handleMove = (event: PointerEvent) => {
      const rect = frame.getBoundingClientRect();
      const text = hudTelemetryUtils.getCursorText(
        (event.clientX - rect.left) / scale,
        (event.clientY - rect.top) / scale,
      );
      if (textRef.current) textRef.current.textContent = text;
    };
    const handleLeave = () => {
      if (textRef.current) textRef.current.textContent = idleText;
    };

    frame.addEventListener('pointermove', handleMove);
    frame.addEventListener('pointerleave', handleLeave);
    return () => {
      frame.removeEventListener('pointermove', handleMove);
      frame.removeEventListener('pointerleave', handleLeave);
    };
  }, [frameRef, scale, idleText]);

  return textRef;
};

export { useHudCursor };
