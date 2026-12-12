import { useCallback, useState } from 'react';
import { photoHistory } from '../photo/photoHistory';
import type { PhotoEdits } from '../photo/photoTypes';

const usePhotoEditHistory = (initialEdits: PhotoEdits) => {
  const [history, setHistory] = useState(() => photoHistory.createPhotoHistory(initialEdits));

  const preview = useCallback(
    (edits: PhotoEdits) => setHistory((current) => photoHistory.previewEdits(current, edits)),
    [],
  );

  const previewWith = useCallback(
    (update: (edits: PhotoEdits) => PhotoEdits) =>
      setHistory((current) => photoHistory.previewEdits(current, update(current.present))),
    [],
  );

  const commit = useCallback(() => setHistory(photoHistory.commitEdits), []);

  const apply = useCallback(
    (edits: PhotoEdits) => setHistory((current) => photoHistory.applyEdits(current, edits)),
    [],
  );

  const undo = useCallback(() => setHistory(photoHistory.undoEdits), []);

  const redo = useCallback(() => setHistory(photoHistory.redoEdits), []);

  return {
    edits: history.present,
    canUndo: history.past.length > 0 || history.present !== history.committed,
    canRedo: history.future.length > 0,
    preview,
    previewWith,
    commit,
    apply,
    undo,
    redo,
  };
};

export { usePhotoEditHistory };
