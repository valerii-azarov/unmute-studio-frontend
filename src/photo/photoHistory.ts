import type { PhotoEdits } from './photoTypes';

const PHOTO_HISTORY_LIMIT = 60;

type PhotoHistory = {
  past: PhotoEdits[];
  present: PhotoEdits;
  committed: PhotoEdits;
  future: PhotoEdits[];
};

const createPhotoHistory = (edits: PhotoEdits): PhotoHistory => {
  return { past: [], present: edits, committed: edits, future: [] };
};

const previewEdits = (history: PhotoHistory, edits: PhotoEdits): PhotoHistory => ({ ...history, present: edits });

const commitEdits = (history: PhotoHistory): PhotoHistory => {
  if (history.present === history.committed) return history;

  return {
    past: [...history.past, history.committed].slice(-PHOTO_HISTORY_LIMIT),
    present: history.present,
    committed: history.present,
    future: [],
  };
};

const applyEdits = (history: PhotoHistory, edits: PhotoEdits) => commitEdits(previewEdits(history, edits));

const undoEdits = (history: PhotoHistory): PhotoHistory => {
  const current = commitEdits(history);
  const previous = current.past.at(-1);
  if (!previous) return current;

  return {
    past: current.past.slice(0, -1),
    present: previous,
    committed: previous,
    future: [current.committed, ...current.future],
  };
};

const redoEdits = (history: PhotoHistory): PhotoHistory => {
  const [next, ...future] = history.future;
  if (!next) return history;

  return { past: [...history.past, history.committed], present: next, committed: next, future };
};

const photoHistory = {
  createPhotoHistory,
  previewEdits,
  commitEdits,
  applyEdits,
  undoEdits,
  redoEdits,
};

export { photoHistory, type PhotoHistory };
