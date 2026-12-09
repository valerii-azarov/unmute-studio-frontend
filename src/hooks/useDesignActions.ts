import { useMemo, type Dispatch, type SetStateAction } from 'react';
import type { Theme } from '../content/types';
import type { UpdateOptions } from '../context/designContext';
import { elementFactory } from '../design/elementFactory';
import type { HistoryAction } from '../design/history';
import type { DesignDocument, DesignElement, ElementPatch } from '../design/types';

type DesignActionsOptions = {
  dispatch: Dispatch<HistoryAction>;
  setSelectedId: Dispatch<SetStateAction<string | null>>;
  setEditingId: Dispatch<SetStateAction<string | null>>;
};

const useDesignActions = ({ dispatch, setSelectedId, setEditingId }: DesignActionsOptions) => {
  return useMemo(() => {
    const select = (id: string | null) => {
      dispatch({ type: 'endCoalesce' });
      setSelectedId(id);
      setEditingId((current) => (current === id ? current : null));
    };

    const load = (document: DesignDocument) => {
      setSelectedId(null);
      setEditingId(null);
      dispatch({ type: 'load', document });
    };

    const addElement = (element: DesignElement, options?: { index?: number }) => {
      dispatch({ type: 'addElement', element, index: options?.index });
      setSelectedId(element.id);
      setEditingId(null);
    };

    const removeElement = (id: string) => {
      dispatch({ type: 'removeElement', id });
      setSelectedId((current) => (current === id ? null : current));
      setEditingId(null);
    };

    const duplicateElement = (id: string) => {
      const newId = elementFactory.createId();
      dispatch({ type: 'duplicateElement', id, newId });
      setSelectedId(newId);
      setEditingId(null);
    };

    const updateElement = (id: string, patch: ElementPatch, options?: UpdateOptions) => {
      dispatch({ type: 'updateElement', id, patch, coalesceKey: options?.coalesceKey });
    };

    const setTheme = (theme: Theme) => dispatch({ type: 'setTheme', theme });

    const moveElement = (id: string, toIndex: number) => dispatch({ type: 'moveElement', id, toIndex });

    const undo = () => {
      setEditingId(null);
      dispatch({ type: 'undo' });
    };

    const redo = () => {
      setEditingId(null);
      dispatch({ type: 'redo' });
    };

    const endCoalesce = () => dispatch({ type: 'endCoalesce' });

    return {
      select,
      setEditingId,
      load,
      addElement,
      removeElement,
      duplicateElement,
      updateElement,
      setTheme,
      moveElement,
      undo,
      redo,
      endCoalesce,
    };
  }, [dispatch, setSelectedId, setEditingId]);
};

export { useDesignActions };
