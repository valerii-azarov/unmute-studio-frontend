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

const designReducer = (state: DesignDocument, action: DesignAction): DesignDocument => {
  switch (action.type) {
    case 'load':
      return action.document;
    case 'addElement':
      return { ...state, elements: insertAt(state.elements, action.element, action.index) };
    case 'removeElement':
      return { ...state, elements: state.elements.filter((element) => element.id !== action.id) };
    case 'duplicateElement': {
      const index = state.elements.findIndex((element) => element.id === action.id);
      if (index < 0) return state;

      const source = state.elements[index];
      const copy: DesignElement = {
        ...source,
        id: action.newId,
        x: source.x + DUPLICATE_OFFSET,
        y: source.y + DUPLICATE_OFFSET,
        fromTemplate: false,
      };
      return { ...state, elements: insertAt(state.elements, copy, index + 1) };
    }
    case 'moveElement': {
      const index = state.elements.findIndex((element) => element.id === action.id);
      const toIndex = Math.max(0, Math.min(action.toIndex, state.elements.length - 1));
      if (index < 0 || index === toIndex) return state;

      const elements = [...state.elements];
      const [moved] = elements.splice(index, 1);
      elements.splice(toIndex, 0, moved);
      return { ...state, elements };
    }
    case 'updateElement': {
      const target = state.elements.find((element) => element.id === action.id);
      if (!target || !hasChanges(target, action.patch)) return state;

      return {
        ...state,
        elements: state.elements.map((element) => {
          return element.id === action.id ? applyPatch(element, action.patch) : element;
        }),
      };
    }
    case 'setTheme':
      return state.theme === action.theme ? state : { ...state, theme: action.theme };
    default:
      return state;
  }
};

export { designReducer, type DesignAction };
