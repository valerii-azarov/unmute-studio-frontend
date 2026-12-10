import { useMemo, type Dispatch, type RefObject, type SetStateAction } from 'react';
import type { Theme } from '../content/types';
import type { UpdateOptions } from '../context/designContext';
import { elementFactory } from '../design/elementFactory';
import type { HistoryAction } from '../design/history';
import { selectionUtils } from '../design/selectionUtils';
import type { DesignDocument, DesignElement, ElementPatch, ElementUpdate } from '../design/types';

const DUPLICATE_OFFSET = 32;

type DesignActionsOptions = {
  dispatch: Dispatch<HistoryAction>;
  documentRef: RefObject<DesignDocument>;
  setSelectedIds: Dispatch<SetStateAction<string[]>>;
  setEditingId: Dispatch<SetStateAction<string | null>>;
};

const useDesignActions = ({ dispatch, documentRef, setSelectedIds, setEditingId }: DesignActionsOptions) => {
  return useMemo(() => {
    const getElements = () => documentRef.current.elements;

    const applySelection = (ids: string[]) => {
      dispatch({ type: 'endCoalesce' });
      setSelectedIds(ids);
      setEditingId((current) => (current !== null && ids.length === 1 && ids[0] === current ? current : null));
    };

    const select = (id: string | null) => applySelection(id ? selectionUtils.expandGroups([id], getElements()) : []);

    const selectOnly = (id: string) => applySelection([id]);

    const selectIds = (ids: string[]) => applySelection(selectionUtils.expandGroups(ids, getElements()));

    const toggleSelect = (id: string) => {
      const group = selectionUtils.expandGroups([id], getElements());
      setSelectedIds((current) => {
        const isSelected = current.includes(id);
        const next = isSelected ? current.filter((selected) => !group.includes(selected)) : [...current, ...group];
        return [...new Set(next)];
      });
      setEditingId(null);
      dispatch({ type: 'endCoalesce' });
    };

    const load = (document: DesignDocument) => {
      setSelectedIds([]);
      setEditingId(null);
      dispatch({ type: 'load', document });
    };

    const addElement = (element: DesignElement, options?: { index?: number }) => {
      dispatch({ type: 'addElement', element, index: options?.index });
      setSelectedIds([element.id]);
      setEditingId(null);
    };

    const addElements = (elements: DesignElement[]) => {
      dispatch({ type: 'addElements', elements });
      setSelectedIds(elements.map((element) => element.id));
      setEditingId(null);
    };

    const removeElements = (ids: string[]) => {
      dispatch({ type: 'removeElements', ids });
      setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
      setEditingId(null);
    };

    const duplicateElements = (ids: string[]) => {
      const sources = getElements().filter((element) => ids.includes(element.id));
      const copies = selectionUtils.copyElements(sources, {
        offset: DUPLICATE_OFFSET,
        createId: elementFactory.createId,
      });
      if (!copies.length) return;

      const topIndex = getElements().findLastIndex((element) => ids.includes(element.id));
      dispatch({ type: 'addElements', elements: copies, index: topIndex + 1 });
      setSelectedIds(copies.map((element) => element.id));
      setEditingId(null);
    };

    const updateElement = (id: string, patch: ElementPatch, options?: UpdateOptions) => {
      dispatch({ type: 'updateElement', id, patch, coalesceKey: options?.coalesceKey });
    };

    const updateElements = (updates: ElementUpdate[], options?: UpdateOptions) => {
      if (updates.length) dispatch({ type: 'updateElements', updates, coalesceKey: options?.coalesceKey });
    };

    const groupElements = (ids: string[]) => {
      if (ids.length < 2) return;

      const elements = selectionUtils.groupElements(getElements(), ids, elementFactory.createId());
      dispatch({ type: 'replaceElements', elements });
    };

    const ungroupElements = (ids: string[]) => {
      dispatch({ type: 'replaceElements', elements: selectionUtils.ungroupElements(getElements(), ids) });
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
      selectOnly,
      selectIds,
      toggleSelect,
      setEditingId,
      load,
      addElement,
      addElements,
      removeElements,
      duplicateElements,
      updateElement,
      updateElements,
      groupElements,
      ungroupElements,
      setTheme,
      moveElement,
      undo,
      redo,
      endCoalesce,
    };
  }, [dispatch, documentRef, setSelectedIds, setEditingId]);
};

export { useDesignActions };
