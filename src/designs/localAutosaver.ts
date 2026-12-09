import type { PendingSave } from './autosaveTypes';
import { designCacheUtils } from './designCacheUtils';
import { designPhotoUtils } from './designPhotoUtils';

const LOCAL_DELAY_MS = 500;

type LocalAutosaverOptions = {
  onError: (hasError: boolean) => void;
};

const writeCache = ({ session, document }: PendingSave) => {
  designCacheUtils.write(session.uid, session.designId, {
    title: session.title,
    isDirty: true,
    remoteRevision: session.remoteRevision,
    document,
  });
};

const writeCacheSafely = (pending: PendingSave) => {
  try {
    writeCache(pending);
  } catch (error) {
    console.error(error);
  }
};

const createLocalAutosaver = ({ onError }: LocalAutosaverOptions) => {
  let pending: PendingSave | null = null;
  let queue = Promise.resolve();
  let timer: number | undefined;

  const save = (next: PendingSave) => {
    queue = queue.then(async () => {
      try {
        writeCache(next);
        await designPhotoUtils.savePhotos(next.session.designId, next.document);
        onError(false);
      } catch (error) {
        console.error(error);
        onError(true);
      }
    });
  };

  const saveNow = () => {
    const current = pending;
    pending = null;
    if (current) save(current);
  };

  const saveBeforeHide = () => {
    const current = pending;
    saveNow();
    if (current) writeCacheSafely(current);
  };

  const schedule = (next: PendingSave) => {
    pending = next;
    timer = window.setTimeout(saveNow, LOCAL_DELAY_MS);
  };

  const cancel = () => window.clearTimeout(timer);

  const wait = () => queue;

  return { schedule, cancel, saveNow, saveBeforeHide, wait };
};

export { createLocalAutosaver };
