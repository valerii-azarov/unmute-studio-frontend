import { useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from 'react';

const START_SHARE = 0.5;
const MIN_SHARE = 0;
const MAX_SHARE = 1;
const KEY_STEP = 0.05;
const KEY_STEPS: Record<string, number> = { ArrowLeft: -KEY_STEP, ArrowRight: KEY_STEP };

const clampShare = (share: number) => Math.min(MAX_SHARE, Math.max(MIN_SHARE, share));

const useSplitDrag = (containerRef: RefObject<HTMLElement | null>) => {
  const [share, setShare] = useState(START_SHARE);
  const pointerRef = useRef<number | null>(null);

  const moveTo = (clientX: number) => {
    const bounds = containerRef.current?.getBoundingClientRect();
    if (!bounds || bounds.width <= 0) return;

    setShare(clampShare((clientX - bounds.left) / bounds.width));
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = event.pointerId;
    moveTo(event.clientX);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (pointerRef.current === event.pointerId) moveTo(event.clientX);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (pointerRef.current === event.pointerId) pointerRef.current = null;
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) return;

    event.preventDefault();
    event.stopPropagation();
    setShare((current) => clampShare(current + step));
  };

  return {
    share,
    handleProps: {
      onPointerDown: handlePointerDown,
      onPointerMove: handlePointerMove,
      onPointerUp: handlePointerEnd,
      onPointerCancel: handlePointerEnd,
      onKeyDown: handleKeyDown,
    },
  };
};

export { useSplitDrag };
