import { useEffect, useState } from 'react';
import { layoutConfig } from '../config/layoutConfig';
import type { EditorTab } from '../content/types';

const SETTLE_DELAY_MS = 450;
const DESKTOP_TAB: EditorTab = 'design';

const getInitialTab = () => (window.matchMedia(layoutConfig.desktopQuery).matches ? DESKTOP_TAB : null);

const useSettledSelection = (selectedId: string | null) => {
  const [settledId, setSettledId] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => setSettledId(selectedId), selectedId ? SETTLE_DELAY_MS : 0);
    return () => {
      window.clearTimeout(timer);
    };
  }, [selectedId]);

  return selectedId !== null && settledId === selectedId;
};

const useEditorPanel = (selectedId: string | null) => {
  const [tab, setTab] = useState<EditorTab | null>(getInitialTab);
  const [tabPickedFor, setTabPickedFor] = useState<string | null>(null);
  const isSettled = useSettledSelection(selectedId);
  const isTabOverSelection = selectedId !== null && tabPickedFor === selectedId;
  const isPropertiesOpen = selectedId !== null && !isTabOverSelection && (tab !== null || isSettled);
  const activeTab = isPropertiesOpen ? null : tab;

  const openTab = (next: EditorTab) => {
    if (selectedId && !isTabOverSelection) {
      setTabPickedFor(selectedId);
      setTab(next);
      return;
    }
    setTab((current) => (current === next ? null : next));
  };

  const close = () => setTab(null);

  return { activeTab, isPropertiesOpen, isOpen: isPropertiesOpen || activeTab !== null, openTab, close };
};

export { useEditorPanel };
