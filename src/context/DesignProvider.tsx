import { useCallback, useMemo, useReducer, useState, type ReactNode } from 'react';
import type { Theme } from '../content/types';
import { designReducer } from '../design/designReducer';
import { elementFactory } from '../design/elementFactory';
import type { DesignDocument, DesignElement, ElementPatch } from '../design/types';
import { DesignContext, type DesignContextValue, type UpdateOptions } from './designContext';

type DesignProviderProps = {
  createInitialDocument: () => DesignDocument;
  children: ReactNode;
};

const DesignProvider = ({ createInitialDocument, children }: DesignProviderProps) => {
  const [document, dispatch] = useReducer(designReducer, undefined, createInitialDocument);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const select = useCallback((id: string | null) => {
    setSelectedId(id);
    setEditingId((current) => (current === id ? current : null));
  }, []);

  const load = useCallback((next: DesignDocument) => {
    setSelectedId(null);
    setEditingId(null);
    dispatch({ type: 'load', document: next });
  }, []);

  const addElement = useCallback((element: DesignElement, options?: { index?: number }) => {
    dispatch({ type: 'addElement', element, index: options?.index });
    setSelectedId(element.id);
    setEditingId(null);
  }, []);

  const removeElement = useCallback((id: string) => {
    dispatch({ type: 'removeElement', id });
    setSelectedId((current) => (current === id ? null : current));
    setEditingId(null);
  }, []);

  const duplicateElement = useCallback((id: string) => {
    const newId = elementFactory.createId();
    dispatch({ type: 'duplicateElement', id, newId });
    setSelectedId(newId);
    setEditingId(null);
  }, []);

  const updateElement = useCallback((id: string, patch: ElementPatch, options?: UpdateOptions) => {
    dispatch({ type: 'updateElement', id, patch, coalesceKey: options?.coalesceKey });
  }, []);

  const setTheme = useCallback((theme: Theme) => {
    dispatch({ type: 'setTheme', theme });
  }, []);

  const value = useMemo<DesignContextValue>(() => {
    const selected = document.elements.find((element) => element.id === selectedId) ?? null;
    const isEditing = selected?.type === 'text' && editingId === selected.id;
    return {
      document,
      selectedId: selected ? selected.id : null,
      selected,
      editingId: isEditing ? editingId : null,
      select,
      setEditingId,
      load,
      addElement,
      removeElement,
      duplicateElement,
      updateElement,
      setTheme,
    };
  }, [
    document,
    selectedId,
    editingId,
    select,
    load,
    addElement,
    removeElement,
    duplicateElement,
    updateElement,
    setTheme,
  ]);

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
};

export { DesignProvider };
