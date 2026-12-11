import { useEffect } from 'react';
import type { BrushMode } from '../ai/cutoutBrushUtils';
import { domUtils } from '../utils/domUtils';
import { useLatestRef } from './useLatestRef';

type CutoutBrushShortcutsOptions = {
  onUndo: () => void;
  onRedo: () => void;
  onMode: (mode: BrushMode) => void;
  onResize: (direction: 1 | -1) => void;
};

const getCodeActions = (options: CutoutBrushShortcutsOptions): Record<string, () => void> => ({
  KeyE: () => options.onMode('erase'),
  KeyR: () => options.onMode('restore'),
  BracketLeft: () => options.onResize(-1),
  BracketRight: () => options.onResize(1),
});

const handleKeyDown = (event: KeyboardEvent, options: CutoutBrushShortcutsOptions) => {
  if (domUtils.isEditableTarget(event.target)) return;

  event.stopImmediatePropagation();
  if (event.altKey) return;

  if ((event.metaKey || event.ctrlKey) && event.code === 'KeyZ') {
    event.preventDefault();
    if (event.shiftKey) options.onRedo();
    else options.onUndo();
    return;
  }
  if (event.metaKey || event.ctrlKey) return;

  const action = getCodeActions(options)[event.code];
  if (!action) return;

  event.preventDefault();
  action();
};

const useCutoutBrushShortcuts = (options: CutoutBrushShortcutsOptions) => {
  const optionsRef = useLatestRef(options);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event, optionsRef.current);
    window.addEventListener('keydown', onKeyDown, { capture: true });
    return () => window.removeEventListener('keydown', onKeyDown, { capture: true });
  }, [optionsRef]);
};

export { useCutoutBrushShortcuts };
