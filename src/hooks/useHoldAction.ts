import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react';
import { useLatestRef } from './useLatestRef';

const HOLD_KEYS = new Set([' ', 'Enter']);
const DONE_VIBRATION_MS = 12;
const HINT_MS = 1600;

type HoldActionOptions = {
  holdMs: number;
  afterDoneMs: number;
  onComplete: () => void;
};

const useHoldAction = ({ holdMs, afterDoneMs, onComplete }: HoldActionOptions) => {
  const [isHolding, setIsHolding] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isHinting, setIsHinting] = useState(false);
  const onCompleteRef = useLatestRef(onComplete);
  const timerRef = useRef<number | null>(null);
  const hintTimerRef = useRef<number | null>(null);

  const clearTimer = () => {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  };

  const clearHint = () => {
    if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = null;
    setIsHinting(false);
  };

  const showHint = () => {
    clearHint();
    setIsHinting(true);
    hintTimerRef.current = window.setTimeout(clearHint, HINT_MS);
  };

  const finish = () => {
    setIsHolding(false);
    setIsDone(true);
    navigator.vibrate?.(DONE_VIBRATION_MS);
    timerRef.current = window.setTimeout(() => onCompleteRef.current(), afterDoneMs);
  };

  const start = () => {
    if (isDone || isHolding) return;

    clearHint();
    setIsHolding(true);
    timerRef.current = window.setTimeout(finish, holdMs);
  };

  const cancel = () => {
    if (isDone || !isHolding) return;

    clearTimer();
    setIsHolding(false);
    showHint();
  };

  useEffect(
    () => () => {
      clearTimer();
      if (hintTimerRef.current !== null) window.clearTimeout(hintTimerRef.current);
    },
    [],
  );

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    if (event.button !== 0) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    start();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!HOLD_KEYS.has(event.key)) return;

    event.preventDefault();
    if (!event.repeat) start();
  };

  const handleKeyUp = (event: KeyboardEvent<HTMLElement>) => {
    if (HOLD_KEYS.has(event.key)) cancel();
  };

  const handlers = {
    onPointerDown: handlePointerDown,
    onPointerUp: cancel,
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
    onKeyDown: handleKeyDown,
    onKeyUp: handleKeyUp,
    onBlur: cancel,
    onContextMenu: (event: MouseEvent<HTMLElement>) => event.preventDefault(),
  };

  return { isHolding, isDone, isHinting, handlers };
};

export { useHoldAction };
