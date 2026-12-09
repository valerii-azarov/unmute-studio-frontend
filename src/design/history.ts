import { designReducer, type DesignAction } from './designReducer';
import type { DesignDocument } from './types';

const HISTORY_LIMIT = 100;

type HistoryState = {
  past: DesignDocument[];
  present: DesignDocument;
  future: DesignDocument[];
  coalesceKey: string | null;
  loadId: number;
};

type HistoryAction = DesignAction | { type: 'undo' } | { type: 'redo' } | { type: 'endCoalesce' };

const createHistory = (present: DesignDocument, loadId = 0): HistoryState => {
  return { past: [], present, future: [], coalesceKey: null, loadId };
};

const withHistory = (state: HistoryState, action: HistoryAction): HistoryState => {
  switch (action.type) {
    case 'undo': {
      if (!state.past.length) return state;

      const previous = state.past[state.past.length - 1];
      return {
        past: state.past.slice(0, -1),
        present: previous,
        future: [state.present, ...state.future],
        coalesceKey: null,
        loadId: state.loadId,
      };
    }
    case 'redo': {
      if (!state.future.length) return state;
      const [next, ...future] = state.future;
      return { past: [...state.past, state.present], present: next, future, coalesceKey: null, loadId: state.loadId };
    }
    case 'endCoalesce':
      return state.coalesceKey === null ? state : { ...state, coalesceKey: null };
    case 'load':
      return createHistory(action.document, state.loadId + 1);
    default: {
      const next = designReducer(state.present, action);
      const coalesceKey = action.type === 'updateElement' ? (action.coalesceKey ?? null) : null;
      if (next === state.present) return state;
      if (coalesceKey && coalesceKey === state.coalesceKey) {
        return { ...state, present: next, future: [] };
      }
      return {
        past: [...state.past, state.present].slice(-HISTORY_LIMIT),
        present: next,
        future: [],
        coalesceKey,
        loadId: state.loadId,
      };
    }
  }
};

export { createHistory, withHistory, type HistoryAction, type HistoryState };
