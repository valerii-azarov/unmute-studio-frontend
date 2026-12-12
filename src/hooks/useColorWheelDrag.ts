import { useRef, type KeyboardEvent, type PointerEvent } from 'react';

type WheelValue = {
  hue: number;
  amount: number;
};

type ColorWheelDragOptions = {
  value: WheelValue;
  onChange: (value: WheelValue, isFinal: boolean) => void;
};

const FULL_TURN = 360;
const PERCENT = 100;
const KEY_STEP = 5;

const readValue = (event: PointerEvent<HTMLElement>): WheelValue => {
  const bounds = event.currentTarget.getBoundingClientRect();
  const radius = bounds.width / 2;
  const x = event.clientX - bounds.left - radius;
  const y = event.clientY - bounds.top - radius;
  const hue = Math.round(((Math.atan2(y, x) * 180) / Math.PI + FULL_TURN) % FULL_TURN);
  const amount = Math.round(Math.min(1, Math.hypot(x, y) / radius) * PERCENT);
  return { hue, amount };
};

const KEY_CHANGES: Record<string, WheelValue> = {
  ArrowLeft: { hue: -KEY_STEP, amount: 0 },
  ArrowRight: { hue: KEY_STEP, amount: 0 },
  ArrowUp: { hue: 0, amount: KEY_STEP },
  ArrowDown: { hue: 0, amount: -KEY_STEP },
};

const useColorWheelDrag = ({ value, onChange }: ColorWheelDragOptions) => {
  const pointerRef = useRef<number | null>(null);

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    pointerRef.current = event.pointerId;
    onChange(readValue(event), false);
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (pointerRef.current === event.pointerId) onChange(readValue(event), false);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    if (pointerRef.current !== event.pointerId) return;

    pointerRef.current = null;
    onChange(readValue(event), true);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const change = KEY_CHANGES[event.key];
    if (!change) return;

    event.preventDefault();
    onChange(
      {
        hue: (value.hue + change.hue + FULL_TURN) % FULL_TURN,
        amount: Math.max(0, Math.min(PERCENT, value.amount + change.amount)),
      },
      true,
    );
  };

  return {
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
    onKeyDown: handleKeyDown,
  };
};

export type { WheelValue };
export { useColorWheelDrag };
