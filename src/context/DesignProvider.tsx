import { useMemo, useReducer, useState, type ReactNode } from 'react';
import { createHistory, withHistory } from '../design/history';
import { pageUtils } from '../design/pageUtils';
import type { DesignDocument } from '../design/types';
import { useDesignActions } from '../hooks/useDesignActions';
import { useLatestRef } from '../hooks/useLatestRef';
import { DesignContext, type DesignContextValue } from './designContext';

type DesignProviderProps = {
  createInitialDocument: () => DesignDocument;
  children: ReactNode;
};

const DesignProvider = ({ createInitialDocument, children }: DesignProviderProps) => {
  const [history, dispatch] = useReducer(withHistory, undefined, () => createHistory(createInitialDocument()));
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [framingId, setFramingId] = useState<string | null>(null);
  const [storedPageIndex, setPageIndex] = useState(0);
  const [propertiesRequest, setPropertiesRequest] = useState(0);
  const { present: document, loadId, past, future } = history;
  const pageCount = pageUtils.getPageCount(document);
  const pageIndex = Math.min(storedPageIndex, pageCount - 1);
  const documentRef = useLatestRef(document);
  const pageIndexRef = useLatestRef(pageIndex);
  const actions = useDesignActions({
    dispatch,
    documentRef,
    setSelectedIds,
    setEditingId,
    setFramingId,
    setPageIndex,
    pageIndexRef,
  });
  const canUndo = past.length > 0;
  const canRedo = future.length > 0;

  const value = useMemo<DesignContextValue>(() => {
    const selection = document.elements.filter((element) => selectedIds.includes(element.id));
    const selected = selection.length === 1 ? selection[0] : null;
    const isEditable = selected?.type === 'text' || selected?.type === 'image';
    const isEditing = isEditable && editingId === selected.id;
    const isFraming = selected?.type === 'image' && Boolean(selected.src) && framingId === selected.id;
    const ids = selection.map((element) => element.id);

    return {
      ...actions,
      requestProperties: () => setPropertiesRequest((count) => count + 1),
      document,
      selectedIds: ids,
      selection,
      selected,
      selectedId: selected ? selected.id : null,
      selectionKey: ids.length ? `${ids.join(' ')}#${propertiesRequest}` : null,
      editingId: isEditing ? editingId : null,
      framingId: isFraming ? framingId : null,
      pageIndex,
      pageCount,
      pageOffset: pageIndex * pageUtils.getPageWidth(document),
      loadId,
      canUndo,
      canRedo,
    };
  }, [
    actions,
    document,
    selectedIds,
    editingId,
    framingId,
    pageIndex,
    pageCount,
    loadId,
    canUndo,
    canRedo,
    propertiesRequest,
  ]);

  return <DesignContext.Provider value={value}>{children}</DesignContext.Provider>;
};

export { DesignProvider };
