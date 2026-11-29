import type { Theme } from '../content/types';
import type { DesignDocument, DesignElement, ElementPatch } from './types';

const DUPLICATE_OFFSET = 32;

type DesignAction =
  | { type: 'load'; document: DesignDocument }
  | { type: 'addElement'; element: DesignElement; index?: number }
  | { type: 'removeElement'; id: string }
  | { type: 'duplicateElement'; id: string; newId: string }
  | { type: 'updateElement'; id: string; patch: ElementPatch; coalesceKey?: string }
  | { type: 'setTheme'; theme: Theme };

const applyPatch = (element: DesignElement, patch: ElementPatch) => {
  return { ...element, ...patch, id: element.id, type: element.type } as DesignElement;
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
    case 'updateElement':
      return {
        ...state,
        elements: state.elements.map((element) => {
          return element.id === action.id ? applyPatch(element, action.patch) : element;
        }),
      };
    case 'setTheme':
      return state.theme === action.theme ? state : { ...state, theme: action.theme };
    default:
      return state;
  }
};

export { designReducer, type DesignAction };
