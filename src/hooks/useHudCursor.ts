import { useEffect, useRef, type RefObject } from 'react';
import { hudTelemetryUtils } from '../components/HudTelemetry/utils/hudTelemetryUtils';

type HudCursorInput = {
  viewportRef: RefObject<HTMLDivElement | null>;
  pageRef: RefObject<HTMLDivElement | null>;
  scale: number;
  idleText: string;
};

const useHudCursor = ({ viewportRef, pageRef, scale, idleText }: HudCursorInput) => {
  const textRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport || scale <= 0) return;

    const handleMove = (event: PointerEvent) => {
      const rect = pageRef.current?.getBoundingClientRect();
      if (!rect || !textRef.current) return;

      const x = (event.clientX - rect.left) / scale;
      const y = (event.clientY - rect.top) / scale;
      textRef.current.textContent = hudTelemetryUtils.getCursorText(x, y);
    };
    const handleLeave = () => {
      if (textRef.current) textRef.current.textContent = idleText;
    };

    viewport.addEventListener('pointermove', handleMove);
    viewport.addEventListener('pointerleave', handleLeave);
    return () => {
      viewport.removeEventListener('pointermove', handleMove);
      viewport.removeEventListener('pointerleave', handleLeave);
    };
  }, [viewportRef, pageRef, scale, idleText]);

  return textRef;
};

export { useHudCursor };
