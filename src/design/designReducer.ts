import type { Theme } from '../content/types';
import { colorUtils, type ColorSwap } from './colorUtils';
import { elementBoxUtils } from './elementBoxUtils';
import type {
  BackgroundGradient,
  BackgroundPattern,
  ColorToken,
  DesignDocument,
  DesignElement,
  ElementPatch,
  ElementUpdate,
} from './types';
import type { PaletteId } from './palettePresets';

type DesignAction =
  | { type: 'load'; document: DesignDocument }
  | { type: 'addElement'; element: DesignElement; index?: number }
  | { type: 'addElements'; elements: DesignElement[]; index?: number }
  | { type: 'removeElements'; ids: string[] }
  | { type: 'moveElement'; id: string; toIndex: number }
  | { type: 'updateElement'; id: string; patch: ElementPatch; coalesceKey?: string }
  | { type: 'updateElements'; updates: ElementUpdate[]; coalesceKey?: string }
  | { type: 'replaceElements'; elements: DesignElement[]; coalesceKey?: string }
  | { type: 'setPages'; elements: DesignElement[]; pageCount: number }
  | { type: 'replaceColor'; colors: ColorSwap }
  | { type: 'setPalette'; theme: Theme; paletteId: PaletteId | null }
  | { type: 'setBackground'; background: ColorToken }
  | { type: 'setBackgroundPattern'; pattern: BackgroundPattern | null; coalesceKey?: string }
  | { type: 'setBackgroundGradient'; gradient: BackgroundGradient | null; coalesceKey?: string };

const applyPatch = (element: DesignElement, patch: ElementPatch) => {
  const patched = { ...element, ...patch, id: element.id, type: element.type } as DesignElement;
  return elementBoxUtils.syncBox(element, patched);
};

const hasChanges = (element: DesignElement, patch: ElementPatch) => {
  const current = element as Record<string, unknown>;
  return Object.entries(patch).some(([key, value]) => current[key] !== value);
};

const insertAt = (elements: DesignElement[], added: DesignElement[], index = elements.length) => {
  const next = [...elements];
  next.splice(Math.max(0, Math.min(index, next.length)), 0, ...added);
  return next;
};

const findIndex = (elements: DesignElement[], id: string) => elements.findIndex((element) => element.id === id);

const moveElement = (state: DesignDocument, id: string, toIndex: number) => {
  const index = findIndex(state.elements, id);
  const targetIndex = Math.max(0, Math.min(toIndex, state.elements.length - 1));
  if (index < 0 || index === targetIndex) return state;

  const elements = [...state.elements];
  const [moved] = elements.splice(index, 1);
  elements.splice(targetIndex, 0, moved);
  return { ...state, elements };
};

const updateElements = (state: DesignDocument, updates: ElementUpdate[]) => {
  const patches = new Map(updates.map(({ id, patch }) => [id, patch]));
  let isChanged = false;
  const elements = state.elements.map((element) => {
    const patch = patches.get(element.id);
    if (!patch || !hasChanges(element, patch)) return element;

    isChanged = true;
    return applyPatch(element, patch);
  });
  return isChanged ? { ...state, elements } : state;
};

const removeElements = (state: DesignDocument, ids: string[]) => {
  const removed = new Set(ids);
  const elements = state.elements.filter((element) => !removed.has(element.id));
  return elements.length === state.elements.length ? state : { ...state, elements };
};

const designReducer = (state: DesignDocument, action: DesignAction): DesignDocument => {
  switch (action.type) {
    case 'load':
      return action.document;
    case 'addElement':
      return { ...state, elements: insertAt(state.elements, [action.element], action.index) };
    case 'addElements':
      return action.elements.length
        ? { ...state, elements: insertAt(state.elements, action.elements, action.index) }
        : state;
    case 'removeElements':
      return removeElements(state, action.ids);
    case 'moveElement':
      return moveElement(state, action.id, action.toIndex);
    case 'updateElement':
      return updateElements(state, [{ id: action.id, patch: action.patch }]);
    case 'updateElements':
      return updateElements(state, action.updates);
    case 'replaceElements':
      return { ...state, elements: action.elements };
    case 'setPages':
      return { ...state, elements: action.elements, pageCount: action.pageCount };
    case 'replaceColor':
      return colorUtils.replaceColor(state, action.colors);
    case 'setPalette': {
      const paletteId = action.paletteId ?? undefined;
      if (state.theme === action.theme && state.paletteId === paletteId) return state;
      return { ...state, theme: action.theme, paletteId };
    }
    case 'setBackground':
      return state.background === action.background ? state : { ...state, background: action.background };
    case 'setBackgroundPattern':
      return { ...state, backgroundPattern: action.pattern ?? undefined };
    case 'setBackgroundGradient':
      return { ...state, backgroundGradient: action.gradient ?? undefined };
  }
};

export { designReducer, type DesignAction };
