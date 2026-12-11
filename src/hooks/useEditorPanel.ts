import { useEffect, useState } from 'react';
import { layoutConfig } from '../config/layoutConfig';
import type { EditorTab } from '../content/types';
import { useMediaQuery } from './useMediaQuery';

const SETTLE_DELAY_MS = 450;
const DESKTOP_TAB: EditorTab = 'design';
const SELECTION_TAB: EditorTab = 'layers';

const getInitialTab = () => (window.matchMedia(layoutConfig.desktopQuery).matches ? DESKTOP_TAB : null);

const useSettledSelection = (selectionKey: string | null) => {
  const [settledKey, setSettledKey] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettledKey(selectionKey), selectionKey ? SETTLE_DELAY_MS : 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [selectionKey]);

  return selectionKey !== null && settledKey !== null;
};

const useEditorPanel = (selectionKey: string | null) => {
  const [tab, setTab] = useState<EditorTab | null>(getInitialTab);
  const [tabPickedFor, setTabPickedFor] = useState<string | null>(null);
  const isDesktop = useMediaQuery(layoutConfig.desktopQuery);
  const isSettled = useSettledSelection(selectionKey);
  const isTabOverSelection = selectionKey !== null && (tabPickedFor === selectionKey || tab === SELECTION_TAB);
  const isPropertiesInPanel = !isDesktop && selectionKey !== null && !isTabOverSelection && (tab !== null || isSettled);
  const activeTab = isPropertiesInPanel ? null : tab;

  const openTab = (next: EditorTab) => {
    if (!isDesktop && selectionKey && !isTabOverSelection) {
      setTabPickedFor(selectionKey);
      setTab(next);
      return;
    }
    setTab((current) => (current === next ? null : next));
  };

  const close = () => setTab(null);

  return {
    activeTab,
    isPropertiesInPanel,
    isPropertiesAside: isDesktop && selectionKey !== null,
    isOpen: isPropertiesInPanel || activeTab !== null,
    openTab,
    close,
  };
};

export { useEditorPanel };
