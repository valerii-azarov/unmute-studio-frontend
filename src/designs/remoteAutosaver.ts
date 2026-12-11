import type { CloudAccess, DesignSession, SaveStatus } from '../design/types';
import { asyncUtils } from '../utils/asyncUtils';
import type { PendingSave } from './autosaveTypes';
import { designCacheUtils } from './designCacheUtils';
import { designCloudUtils } from './designCloudUtils';
import { photoRefUtils } from './photoRefUtils';

const REMOTE_DELAY_MS = 1500;
const RETRY_DELAY_MS = 15000;

type RemoteAutosaverOptions = {
  setStatus: (session: DesignSession, status: SaveStatus) => void;
  readPreview: (session: DesignSession) => string | undefined;
  getCloudAccess: () => CloudAccess;
};

const isOnline = () => typeof navigator === 'undefined' || navigator.onLine;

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
  return revision;
};

const markPersisted = (session: DesignSession, revision: string) => {
  session.isPersisted = true;
  session.remoteRevision = revision;
};

const createRemoteAutosaver = ({ setStatus, readPreview, getCloudAccess }: RemoteAutosaverOptions) => {
  const pendings = new Map<DesignSession, PendingSave>();
  let queue = Promise.resolve();
  let timer: number | undefined;
  let retryTimer: number | undefined;

  const isLatest = (pending: PendingSave) => pendings.get(pending.session) === pending;

  const hasPending = (session: DesignSession) => pendings.has(session);

  const scheduleRetry = () => {
    if (retryTimer !== undefined) return;

    retryTimer = window.setTimeout(() => {
      retryTimer = undefined;
      syncAll();
    }, RETRY_DELAY_MS);
  };

  const markSaved = (session: DesignSession, revision: string) => {
    pendings.delete(session);
    designCacheUtils.markSynced(session.uid, session.designId, revision);
    setStatus(session, 'saved');
  };

  const handleError = (session: DesignSession, error: unknown) => {
    console.error(error);
    if (!designCloudUtils.isNetworkError(error)) return setStatus(session, 'error');

    setStatus(session, 'offline');
    scheduleRetry();
  };

  const upload = async (pending: PendingSave, preview: string | undefined) => {
    const { session } = pending;
    if (!isLatest(pending)) return;
    if (getCloudAccess() === 'blocked') return setStatus(session, 'device');
    if (getCloudAccess() === 'unknown') return;
    if (!isOnline()) return setStatus(session, 'offline');

    setStatus(session, 'saving');
    try {
      const revision = await sendRemote(pending, preview);
      markPersisted(session, revision);
      if (isLatest(pending)) markSaved(session, revision);
    } catch (error) {
      handleError(session, error);
    }
  };

  const sync = (pending: PendingSave) => {
    const preview = isLatest(pending) ? readPreview(pending.session) : undefined;
    queue = queue.then(() => upload(pending, preview));
  };

  const syncAll = () => pendings.forEach(sync);

  const schedule = (pending: PendingSave) => {
    pendings.set(pending.session, pending);
    timer = window.setTimeout(() => sync(pending), REMOTE_DELAY_MS);
  };

  const cancel = () => window.clearTimeout(timer);

  const stopRetry = () => window.clearTimeout(retryTimer);

  const waitWithin = async (timeoutMs: number) => {
    if (!isOnline() || pendings.size === 0 || getCloudAccess() !== 'allowed') return;
    await asyncUtils.settleWithin(queue, timeoutMs);
  };

  return { schedule, cancel, hasPending, syncAll, stopRetry, waitWithin };
};

export { createRemoteAutosaver, isOnline };
