import type { Theme } from '../content/types';
import type { DesignDocument, DesignElement, ElementPatch } from './types';

type DesignAction =
  | { type: 'load'; document: DesignDocument }
  | { type: 'updateElement'; id: string; patch: ElementPatch }
  | { type: 'setTheme'; theme: Theme };

const applyPatch = (element: DesignElement, patch: ElementPatch) => {
  return { ...element, ...patch, id: element.id, type: element.type } as DesignElement;
};

const designReducer = (state: DesignDocument, action: DesignAction): DesignDocument => {
  switch (action.type) {
    case 'load':
      return action.document;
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
