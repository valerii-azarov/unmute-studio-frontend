import type { Theme } from '../content/types';
import type { DesignDocument, DesignElement, ElementPatch } from './types';

const DUPLICATE_OFFSET = 32;

type DesignAction =
  | { type: 'load'; document: DesignDocument }
  | { type: 'addElement'; element: DesignElement; index?: number }
  | { type: 'removeElement'; id: string }
  | { type: 'duplicateElement'; id: string; newId: string }
  | { type: 'moveElement'; id: string; toIndex: number }
  | { type: 'updateElement'; id: string; patch: ElementPatch; coalesceKey?: string }
  | { type: 'setTheme'; theme: Theme };

const applyPatch = (element: DesignElement, patch: ElementPatch) => {
  return { ...element, ...patch, id: element.id, type: element.type } as DesignElement;
};

const hasChanges = (element: DesignElement, patch: ElementPatch) => {
  const current = element as Record<string, unknown>;
  return Object.entries(patch).some(([key, value]) => current[key] !== value);
};

const insertAt = (elements: DesignElement[], element: DesignElement, index = elements.length) => {
  const next = [...elements];
  next.splice(Math.max(0, Math.min(index, next.length)), 0, element);
  return next;
};

const findIndex = (elements: DesignElement[], id: string) => elements.findIndex((element) => element.id === id);

const duplicateElement = (state: DesignDocument, id: string, newId: string) => {
  const index = findIndex(state.elements, id);
  if (index < 0) return state;

  const source = state.elements[index];
  const copy: DesignElement = {
    ...source,
    id: newId,
    x: source.x + DUPLICATE_OFFSET,
    y: source.y + DUPLICATE_OFFSET,
    fromTemplate: false,
  };
  return { ...state, elements: insertAt(state.elements, copy, index + 1) };
};

const moveElement = (state: DesignDocument, id: string, toIndex: number) => {
  const index = findIndex(state.elements, id);
  const targetIndex = Math.max(0, Math.min(toIndex, state.elements.length - 1));
  if (index < 0 || index === targetIndex) return state;

  const elements = [...state.elements];
  const [moved] = elements.splice(index, 1);
  elements.splice(targetIndex, 0, moved);
  return { ...state, elements };
};

const updateElement = (state: DesignDocument, id: string, patch: ElementPatch) => {
  const target = state.elements.find((element) => element.id === id);
  if (!target || !hasChanges(target, patch)) return state;

  const elements = state.elements.map((element) => (element.id === id ? applyPatch(element, patch) : element));
  return { ...state, elements };
};

const designReducer = (state: DesignDocument, action: DesignAction): DesignDocument => {
  switch (action.type) {
    case 'load':
      return action.document;
    case 'addElement':
      return { ...state, elements: insertAt(state.elements, action.element, action.index) };
    case 'removeElement':
      return { ...state, elements: state.elements.filter((element) => element.id !== action.id) };
    case 'duplicateElement':
      return duplicateElement(state, action.id, action.newId);
    case 'moveElement':
      return moveElement(state, action.id, action.toIndex);
    case 'updateElement':
      return updateElement(state, action.id, action.patch);
    case 'setTheme':
      return state.theme === action.theme ? state : { ...state, theme: action.theme };
  }
};

export { designReducer, type DesignAction };
