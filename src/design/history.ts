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

const undo = (state: HistoryState): HistoryState => {
  if (!state.past.length) return state;

  return {
    past: state.past.slice(0, -1),
    present: state.past[state.past.length - 1],
    future: [state.present, ...state.future],
    coalesceKey: null,
    loadId: state.loadId,
  };
};

const redo = (state: HistoryState): HistoryState => {
  if (!state.future.length) return state;

  const [next, ...future] = state.future;
  return { past: [...state.past, state.present], present: next, future, coalesceKey: null, loadId: state.loadId };
};

const applyEdit = (state: HistoryState, action: DesignAction): HistoryState => {
  const next = designReducer(state.present, action);
  if (next === state.present) return state;

  const isUpdate =
    action.type === 'updateElement' ||
    action.type === 'updateElements' ||
    action.type === 'replaceElements' ||
    action.type === 'setBackgroundPattern' ||
    action.type === 'setBackgroundGradient';
  const coalesceKey = isUpdate ? (action.coalesceKey ?? null) : null;
  if (coalesceKey && coalesceKey === state.coalesceKey) return { ...state, present: next, future: [] };

  return {
    past: [...state.past, state.present].slice(-HISTORY_LIMIT),
    present: next,
    future: [],
    coalesceKey,
    loadId: state.loadId,
  };
};

const withHistory = (state: HistoryState, action: HistoryAction): HistoryState => {
  switch (action.type) {
    case 'undo':
      return undo(state);
    case 'redo':
      return redo(state);
    case 'endCoalesce':
      return state.coalesceKey === null ? state : { ...state, coalesceKey: null };
    case 'load':
      return createHistory(action.document, state.loadId + 1);
    default:
      return applyEdit(state, action);
  }
};

export { createHistory, withHistory, type HistoryAction, type HistoryState };
