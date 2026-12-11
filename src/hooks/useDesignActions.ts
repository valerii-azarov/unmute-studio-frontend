import { useMemo, type Dispatch, type RefObject, type SetStateAction } from 'react';
import type { Theme } from '../content/types';
import type { ReplaceOptions, UpdateOptions } from '../context/designContext';
import type { ColorSwap } from '../design/colorUtils';
import { elementFactory } from '../design/elementFactory';
import type { HistoryAction } from '../design/history';
import { pageUtils, type PagesResult } from '../design/pageUtils';
import { selectionUtils } from '../design/selectionUtils';
import type {
  BackgroundGradient,
  BackgroundPattern,
  ColorToken,
  DesignDocument,
  DesignElement,
  ElementPatch,
  ElementUpdate,
} from '../design/types';
import type { PaletteId } from '../design/palettePresets';

const DUPLICATE_OFFSET = 32;

type DesignActionsOptions = {
  dispatch: Dispatch<HistoryAction>;
  documentRef: RefObject<DesignDocument>;
  setSelectedIds: Dispatch<SetStateAction<string[]>>;
  setEditingId: Dispatch<SetStateAction<string | null>>;
  setFramingId: Dispatch<SetStateAction<string | null>>;
  setPageIndex: Dispatch<SetStateAction<number>>;
  pageIndexRef: RefObject<number>;
};

const useDesignActions = (options: DesignActionsOptions) => {
  const { dispatch, documentRef, setSelectedIds, setEditingId, setFramingId, setPageIndex, pageIndexRef } = options;

  return useMemo(() => {
    const getElements = () => documentRef.current.elements;

    const toCurrentPage = (elements: DesignElement[]) => {
      const offset = pageIndexRef.current * pageUtils.getPageWidth(documentRef.current);
      return pageUtils.shiftElements(elements, offset);
    };

    const clearModes = () => {
      setEditingId(null);
      setFramingId(null);
    };

    const applySelection = (ids: string[]) => {
      dispatch({ type: 'endCoalesce' });
      setSelectedIds(ids);
      setEditingId((current) => (current !== null && ids.length === 1 && ids[0] === current ? current : null));
      setFramingId((current) => (current !== null && ids.length === 1 && ids[0] === current ? current : null));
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
      clearModes();
      dispatch({ type: 'endCoalesce' });
    };

    const load = (document: DesignDocument) => {
      setSelectedIds([]);
      setPageIndex(0);
      clearModes();
      dispatch({ type: 'load', document });
    };

    const addElement = (element: DesignElement, options?: { index?: number }) => {
      const [placed] = toCurrentPage([element]);
      dispatch({ type: 'addElement', element: placed, index: options?.index });
      setSelectedIds([element.id]);
      clearModes();
    };

    const addElements = (elements: DesignElement[]) => {
      dispatch({ type: 'addElements', elements: toCurrentPage(elements) });
      setSelectedIds(elements.map((element) => element.id));
      clearModes();
    };

    const showPage = (index: number) => {
      applySelection([]);
      setPageIndex(index);
    };

    const applyPages = (result: PagesResult, nextIndex: number) => {
      dispatch({ type: 'setPages', elements: result.elements, pageCount: result.pageCount });
      showPage(nextIndex);
    };

    const getPageOperation = () => ({ document: documentRef.current, index: pageIndexRef.current });

    const addPage = () => {
      const operation = getPageOperation();
      if (!pageUtils.canAddPage(operation.document)) return;

      applyPages(pageUtils.insertPage({ ...operation, index: operation.index + 1 }), operation.index + 1);
    };

    const duplicatePage = () => {
      const operation = getPageOperation();
      if (!pageUtils.canAddPage(operation.document)) return;

      applyPages(pageUtils.duplicatePage(operation, elementFactory.createId), operation.index + 1);
    };

    const removePage = () => {
      const operation = getPageOperation();
      const pageCount = pageUtils.getPageCount(operation.document);
      if (pageCount < 2) return;

      applyPages(pageUtils.removePage(operation), Math.min(operation.index, pageCount - 2));
    };

    const movePage = (toIndex: number) => {
      const operation = getPageOperation();
      const isInside = toIndex >= 0 && toIndex < pageUtils.getPageCount(operation.document);
      if (!isInside || toIndex === operation.index) return;

      applyPages(pageUtils.swapPages(operation, toIndex), toIndex);
    };

    const removeElements = (ids: string[]) => {
      dispatch({ type: 'removeElements', ids });
      setSelectedIds((current) => current.filter((id) => !ids.includes(id)));
      clearModes();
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
      clearModes();
    };

    const updateElement = (id: string, patch: ElementPatch, options?: UpdateOptions) => {
      dispatch({ type: 'updateElement', id, patch, coalesceKey: options?.coalesceKey });
    };

    const updateElements = (updates: ElementUpdate[], options?: UpdateOptions) => {
      if (updates.length) dispatch({ type: 'updateElements', updates, coalesceKey: options?.coalesceKey });
    };

    const replaceElements = (elements: DesignElement[], options?: ReplaceOptions) => {
      const ids = new Set(elements.map((element) => element.id));
      dispatch({ type: 'replaceElements', elements, coalesceKey: options?.coalesceKey });
      setSelectedIds((current) => options?.selectedIds ?? current.filter((id) => ids.has(id)));
    };

    const groupElements = (ids: string[]) => {
      if (ids.length < 2) return;

      const elements = selectionUtils.groupElements(getElements(), ids, elementFactory.createId());
      dispatch({ type: 'replaceElements', elements });
    };

    const ungroupElements = (ids: string[]) => {
      dispatch({ type: 'replaceElements', elements: selectionUtils.ungroupElements(getElements(), ids) });
    };

    const setPalette = (theme: Theme, paletteId: PaletteId | null) =>
      dispatch({ type: 'setPalette', theme, paletteId });

    const setBackground = (background: ColorToken) => dispatch({ type: 'setBackground', background });

    const setBackgroundPattern = (pattern: BackgroundPattern | null, options?: UpdateOptions) => {
      dispatch({ type: 'setBackgroundPattern', pattern, coalesceKey: options?.coalesceKey });
    };

    const setBackgroundGradient = (gradient: BackgroundGradient | null, options?: UpdateOptions) => {
      dispatch({ type: 'setBackgroundGradient', gradient, coalesceKey: options?.coalesceKey });
    };

    const replaceColor = (colors: ColorSwap) => dispatch({ type: 'replaceColor', colors });

    const moveElement = (id: string, toIndex: number) => dispatch({ type: 'moveElement', id, toIndex });

    const undo = () => {
      clearModes();
      dispatch({ type: 'undo' });
    };

    const redo = () => {
      clearModes();
      dispatch({ type: 'redo' });
    };

    const endCoalesce = () => dispatch({ type: 'endCoalesce' });

    return {
      select,
      selectOnly,
      selectIds,
      toggleSelect,
      setEditingId,
      setFramingId,
      replaceElements,
      load,
      addElement,
      addElements,
      removeElements,
      duplicateElements,
      updateElement,
      updateElements,
      groupElements,
      ungroupElements,
      setPalette,
      setBackground,
      setBackgroundPattern,
      setBackgroundGradient,
      replaceColor,
      moveElement,
      setPageIndex: showPage,
      addPage,
      duplicatePage,
      removePage,
      movePage,
      undo,
      redo,
      endCoalesce,
    };
  }, [dispatch, documentRef, setSelectedIds, setEditingId, setFramingId, setPageIndex, pageIndexRef]);
};

export { useDesignActions };
