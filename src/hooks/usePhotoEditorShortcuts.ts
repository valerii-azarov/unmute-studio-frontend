import { useEffect } from 'react';
import { domUtils } from '../utils/domUtils';
import { PHOTO_TABS } from '../photo/photoPresets';
import type { PhotoTab } from '../photo/photoTypes';
import { useLatestRef } from './useLatestRef';

const COMPARE_CODE = 'Backslash';
const HELP_CODE = 'Slash';
const DIGIT_PREFIX = 'Digit';

type PhotoEditorShortcutsOptions = {
  onDone: () => void;
  onAuto: () => void;
  onToggleSplit: () => void;
  onToggleHelp: () => void;
  onTab: (tab: PhotoTab) => void;
  onCompare: (isComparing: boolean) => void;
};

const getCodeActions = (options: PhotoEditorShortcutsOptions): Record<string, () => void> => ({
  KeyA: options.onAuto,
  KeyS: options.onToggleSplit,
  [HELP_CODE]: options.onToggleHelp,
});

const getTab = (code: string) => {
  if (!code.startsWith(DIGIT_PREFIX)) return null;

  return PHOTO_TABS[Number(code.slice(DIGIT_PREFIX.length)) - 1] ?? null;
};

const handleKeyDown = (event: KeyboardEvent, options: PhotoEditorShortcutsOptions) => {
  if (domUtils.isEditableTarget(event.target) || event.altKey) return;

  if ((event.metaKey || event.ctrlKey) && event.key === 'Enter') {
    event.preventDefault();
    options.onDone();
    return;
  }
  if (event.metaKey || event.ctrlKey) return;

  const tab = getTab(event.code);
  const action = tab ? () => options.onTab(tab) : getCodeActions(options)[event.code];
  if (event.code === COMPARE_CODE && !event.repeat) options.onCompare(true);
  if (!action || event.repeat) return;

  event.preventDefault();
  action();
};

const usePhotoEditorShortcuts = (options: PhotoEditorShortcutsOptions) => {
  const optionsRef = useLatestRef(options);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event, optionsRef.current);
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === COMPARE_CODE) optionsRef.current.onCompare(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [optionsRef]);
};

export { usePhotoEditorShortcuts };
