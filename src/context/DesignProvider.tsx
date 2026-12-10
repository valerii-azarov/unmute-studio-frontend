import { useMemo, useReducer, useState, type ReactNode } from 'react';
import { createHistory, withHistory } from '../design/history';
import type { DesignDocument } from '../design/types';
import { useDesignActions } from '../hooks/useDesignActions';
import { DesignContext, type DesignContextValue } from './designContext';

type DesignProviderProps = {
  createInitialDocument: () => DesignDocument;
  children: ReactNode;
};

const DesignProvider = ({ createInitialDocument, children }: DesignProviderProps) => {
  const [history, dispatch] = useReducer(withHistory, undefined, () => createHistory(createInitialDocument()));
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const actions = useDesignActions({ dispatch, setSelectedId, setEditingId });
  const { present: document, loadId, past, future } = history;
  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const value = useMemo<DesignContextValue>(() => {
    const selected = document.elements.find((element) => element.id === selectedId) ?? null;
    const isEditable = selected?.type === 'text' || selected?.type === 'image';
    const isEditing = isEditable && editingId === selected.id;

    return {
      ...actions,
      document,
      selected,
      selectedId: selected ? selected.id : null,
      editingId: isEditing ? editingId : null,
      loadId,
      canUndo,
      canRedo,
    };
  }, [actions, document, selectedId, editingId, loadId, canUndo, canRedo]);

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
};

export { DesignProvider };
