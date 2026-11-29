import { useCallback, useMemo, useReducer, useState, type ReactNode } from 'react';
import type { Theme } from '../content/types';
import { designReducer } from '../design/designReducer';
import type { DesignDocument, ElementPatch } from '../design/types';
import { DesignContext, type DesignContextValue } from './designContext';

type DesignProviderProps = {
  createInitialDocument: () => DesignDocument;
  children: ReactNode;
};

const DesignProvider = ({ createInitialDocument, children }: DesignProviderProps) => {
  const [document, dispatch] = useReducer(designReducer, undefined, createInitialDocument);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback((next: DesignDocument) => {
    setSelectedId(null);
    dispatch({ type: 'load', document: next });
  }, []);

  const updateElement = useCallback((id: string, patch: ElementPatch) => {
    dispatch({ type: 'updateElement', id, patch });
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    dispatch({ type: 'setTheme', theme });
  }, []);

  const value = useMemo<DesignContextValue>(() => {
    const hasSelected = document.elements.some((element) => element.id === selectedId);
    return {
      document,
      selectedId: hasSelected ? selectedId : null,
      select: setSelectedId,
      load,
      updateElement,
      setTheme,
    };
  }, [document, selectedId, load, updateElement, setTheme]);

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
};

export { DesignProvider };
