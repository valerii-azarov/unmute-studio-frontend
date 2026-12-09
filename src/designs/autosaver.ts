import type { DesignDocument, DesignSession, SaveStatus } from '../design/types';
import { asyncUtils } from '../utils/asyncUtils';
import { designCacheUtils } from './designCacheUtils';
import { designCloudUtils } from './designCloudUtils';
import { designPhotoUtils } from './designPhotoUtils';
import { photoRefUtils } from './photoRefUtils';

const LOCAL_DELAY_MS = 500;
const REMOTE_DELAY_MS = 1500;
const RETRY_DELAY_MS = 15000;
const LEAVE_TIMEOUT_MS = 3000;

type PendingSave = {
  session: DesignSession;
  document: DesignDocument;
};

type AutosaverOptions = {
  sessionRef: { current: DesignSession };
  previewRef: { current: () => string | null };
  onStatus: (status: SaveStatus) => void;
  onLocalError: (hasError: boolean) => void;
};

const listenTo = (target: EventTarget, listeners: Record<string, () => void>) => {
  const entries = Object.entries(listeners);
  entries.forEach(([type, listener]) => target.addEventListener(type, listener));
  return () => entries.forEach(([type, listener]) => target.removeEventListener(type, listener));
};

const isOnline = () => typeof navigator === 'undefined' || navigator.onLine;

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

const withFallback = async (
  first: () => Promise<void>,
  fallback: () => Promise<void>,
  shouldFallback: (error: unknown) => boolean,
) => {
  try {
    await first();
  } catch (error) {
    if (!shouldFallback(error)) throw error;
    await fallback();
  }
};

const sendRemote = async ({ session, document }: PendingSave, preview: string | undefined) => {
  const { uid, designId, title } = session;
  const stored = photoRefUtils.toStoredDocument(designId, document);
  const revision = designCloudUtils.createRevision();
  const create = () =>
    designCloudUtils.createDesign(uid, designId, { title, document: stored, preview: preview ?? null, revision });
  const update = () => designCloudUtils.updateDesign(uid, designId, { document: stored, preview, revision });
  if (session.isPersisted) await withFallback(update, create, designCloudUtils.isNotFound);
  else await withFallback(create, update, (error) => !designCloudUtils.isNetworkError(error));
  session.isPersisted = true;
  session.remoteRevision = revision;
  return revision;
};

const createAutosaver = ({ sessionRef, previewRef, onStatus, onLocalError }: AutosaverOptions) => {
  let localPending: PendingSave | null = null;
  const remotePending = new Map<DesignSession, PendingSave>();
  let localQueue = Promise.resolve();
  let remoteQueue = Promise.resolve();
  const timers: { local?: number; remote?: number; retry?: number } = {};

  const isCurrent = (session: DesignSession) => session === sessionRef.current;

  const isLatest = (pending: PendingSave) => remotePending.get(pending.session) === pending;

  const hasPending = (session: DesignSession) => remotePending.has(session);

  const setStatus = (session: DesignSession, status: SaveStatus) => {
    if (isCurrent(session)) onStatus(status);
  };

  const readPreview = (session: DesignSession) => {
    if (!isCurrent(session)) return undefined;

    try {
      return previewRef.current() ?? undefined;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  };

  const saveLocal = (pending: PendingSave) => {
    localQueue = localQueue.then(async () => {
      try {
        writeCache(pending);
        await designPhotoUtils.savePhotos(pending.session.designId, pending.document);
        onLocalError(false);
      } catch (error) {
        console.error(error);
        onLocalError(true);
      }
    });
  };

  const saveLocalNow = () => {
    const pending = localPending;
    localPending = null;
    if (pending) saveLocal(pending);
    return pending;
  };

  const scheduleRetry = () => {
    if (timers.retry !== undefined) return;

    timers.retry = window.setTimeout(() => {
      timers.retry = undefined;
      syncAll();
    }, RETRY_DELAY_MS);
  };

  const markSaved = (session: DesignSession, revision: string) => {
    remotePending.delete(session);
    designCacheUtils.markSynced(session.uid, session.designId, revision);
    setStatus(session, 'saved');
  };

  const handleSyncError = (session: DesignSession, error: unknown) => {
    console.error(error);
    if (!designCloudUtils.isNetworkError(error)) {
      setStatus(session, 'error');
      return;
    }
    setStatus(session, 'offline');
    scheduleRetry();
  };

  const upload = async (pending: PendingSave, preview: string | undefined) => {
    const { session } = pending;
    if (!isLatest(pending)) return;
    if (!isOnline()) {
      setStatus(session, 'offline');
      return;
    }
    setStatus(session, 'saving');
    try {
      const revision = await sendRemote(pending, preview);
      if (isLatest(pending)) markSaved(session, revision);
    } catch (error) {
      handleSyncError(session, error);
    }
  };

  const syncRemote = (pending: PendingSave) => {
    const preview = isLatest(pending) ? readPreview(pending.session) : undefined;
    remoteQueue = remoteQueue.then(() => upload(pending, preview));
  };

  const syncAll = () => remotePending.forEach(syncRemote);

  const schedule = (pending: PendingSave) => {
    localPending = pending;
    remotePending.set(pending.session, pending);
    setStatus(pending.session, isOnline() ? 'saving' : 'offline');
    timers.local = window.setTimeout(saveLocalNow, LOCAL_DELAY_MS);
    timers.remote = window.setTimeout(() => syncRemote(pending), REMOTE_DELAY_MS);
  };

  const cancelScheduled = () => {
    window.clearTimeout(timers.local);
    window.clearTimeout(timers.remote);
  };

  const flush = async () => {
    saveLocalNow();
    syncAll();
    await localQueue;
  };

  const flushBeforeLeave = async () => {
    await flush();
    if (!isOnline() || remotePending.size === 0) return;
    await asyncUtils.settleWithin(remoteQueue, LEAVE_TIMEOUT_MS);
  };

  const flushOnHide = () => {
    const pending = saveLocalNow();
    if (pending) writeCacheSafely(pending);
    syncAll();
  };

  const showOfflineIfPending = () => {
    if (hasPending(sessionRef.current)) onStatus('offline');
  };

  const flushIfHidden = () => {
    if (document.visibilityState === 'hidden') flushOnHide();
  };

  const listen = () => {
    const stopWindow = listenTo(window, { pagehide: flushOnHide, online: syncAll, offline: showOfflineIfPending });
    const stopDocument = listenTo(document, { visibilitychange: flushIfHidden });
    return () => {
      stopWindow();
      stopDocument();
      window.clearTimeout(timers.retry);
      flushOnHide();
    };
  };

  return { schedule, cancelScheduled, hasPending, flush, flushBeforeLeave, listen };
};

type Autosaver = ReturnType<typeof createAutosaver>;

export { createAutosaver, type Autosaver };
