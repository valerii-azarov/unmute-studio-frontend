import { useEffect, useRef, useState, type RefObject } from 'react';
import type { DesignDocument, DesignSession, SaveStatus } from '../design/types';
import { designCloudUtils } from '../utils/designCloudUtils';
import { designStorageUtils } from '../utils/designStorageUtils';

const LOCAL_DELAY = 500;
const REMOTE_DELAY = 1500;
const RETRY_DELAY = 15000;
const LEAVE_TIMEOUT = 3000;

type PendingSave = {
  session: DesignSession;
  document: DesignDocument;
};

type AutosaveOptions = {
  document: DesignDocument;
  loadId: number;
  sessionRef: RefObject<DesignSession>;
  getPreview: () => string | null;
};

const isOnline = () => typeof navigator === 'undefined' || navigator.onLine;

const writeCache = ({ session, document }: PendingSave) => {
  designStorageUtils.writeCache(session.uid, session.designId, {
    title: session.title,
    isDirty: true,
    remoteRevision: session.remoteRevision,
    document,
  });
};

const sendRemote = async ({ session, document }: PendingSave, preview: string | null | undefined) => {
  const stored = designStorageUtils.toStoredDocument(session.designId, document);
  const revision = designCloudUtils.createRevision();
  const create = () =>
    designCloudUtils.createDesign(session.uid, session.designId, {
      title: session.title,
      document: stored,
      preview: preview ?? null,
      revision,
    });
  if (!session.isPersisted) {
    try {
      await create();
    } catch (error) {
      if (designCloudUtils.isNetworkError(error)) throw error;
      await designCloudUtils.updateDesign(session.uid, session.designId, { document: stored, preview, revision });
    }
  } else {
    try {
      await designCloudUtils.updateDesign(session.uid, session.designId, { document: stored, preview, revision });
    } catch (error) {
      if (!designCloudUtils.isNotFound(error)) throw error;
      await create();
    }
  }
  session.isPersisted = true;
  session.remoteRevision = revision;
  return revision;
};

const useAutosave = ({ document, loadId, sessionRef, getPreview }: AutosaveOptions) => {
  const [hasLocalError, setHasLocalError] = useState(false);
  const [status, setStatus] = useState<SaveStatus>('saved');
  const baselineRef = useRef({ loadId, document, hasChanged: false });
  const localPendingRef = useRef<PendingSave | null>(null);
  const remotePendingRef = useRef(new Map<DesignSession, PendingSave>());
  const localQueueRef = useRef<Promise<void>>(Promise.resolve());
  const remoteQueueRef = useRef<Promise<void>>(Promise.resolve());
  const retryTimerRef = useRef<number | null>(null);
  const getPreviewRef = useRef(getPreview);

  const updateStatus = (session: DesignSession, next: SaveStatus) => {
    if (session === sessionRef.current) setStatus(next);
  };

  const saveLocal = (pending: PendingSave) => {
    localQueueRef.current = localQueueRef.current.then(async () => {
      try {
        writeCache(pending);
        await designStorageUtils.savePhotos(pending.session.designId, pending.document);
        setHasLocalError(false);
      } catch (error) {
        console.error(error);
        setHasLocalError(true);
      }
    });
    return localQueueRef.current;
  };

  const scheduleRetry = () => {
    if (retryTimerRef.current !== null) return;
    retryTimerRef.current = window.setTimeout(() => {
      retryTimerRef.current = null;
      remotePendingRef.current.forEach((pending) => syncRemote(pending));
    }, RETRY_DELAY);
  };

  const readPreview = (session: DesignSession) => {
    if (session !== sessionRef.current) return undefined;
    try {
      return getPreviewRef.current() ?? undefined;
    } catch (error) {
      console.error(error);
      return undefined;
    }
  };

  const syncRemote = (pending: PendingSave) => {
    const { session } = pending;
    const preview = remotePendingRef.current.get(session) === pending ? readPreview(session) : undefined;
    remoteQueueRef.current = remoteQueueRef.current.then(async () => {
      if (remotePendingRef.current.get(session) !== pending) return;
      if (!isOnline()) {
        updateStatus(session, 'offline');
        return;
      }
      updateStatus(session, 'saving');
      try {
        const revision = await sendRemote(pending, preview);
        if (remotePendingRef.current.get(session) !== pending) return;
        remotePendingRef.current.delete(session);
        designStorageUtils.markCacheSynced(session.uid, session.designId, revision);
        updateStatus(session, 'saved');
      } catch (error) {
        console.error(error);
        if (designCloudUtils.isNetworkError(error)) {
          updateStatus(session, 'offline');
          scheduleRetry();
        } else {
          updateStatus(session, 'error');
        }
      }
    });
    return remoteQueueRef.current;
  };

  const actionsRef = useRef({ saveLocal, syncRemote });

  useEffect(() => {
    getPreviewRef.current = getPreview;
    actionsRef.current = { saveLocal, syncRemote };
  });

  useEffect(() => {
    const { saveLocal: saveLocalNow, syncRemote: syncRemoteNow } = actionsRef.current;
    const session = sessionRef.current;
    if (baselineRef.current.loadId !== loadId) {
      baselineRef.current = { loadId, document, hasChanged: false };
      if (!session.pendingSync) setStatus(remotePendingRef.current.has(session) ? 'saving' : 'saved');
    }
    const baseline = baselineRef.current;
    if (session.pendingSync) {
      session.pendingSync = false;
      baseline.hasChanged = true;
    }
    if (document === baseline.document && !baseline.hasChanged) return;
    baseline.hasChanged = true;
    const pending = { session, document };
    localPendingRef.current = pending;
    remotePendingRef.current.set(session, pending);
    setStatus(isOnline() ? 'saving' : 'offline');
    const localTimer = window.setTimeout(() => {
      localPendingRef.current = null;
      saveLocalNow(pending);
    }, LOCAL_DELAY);
    const remoteTimer = window.setTimeout(() => syncRemoteNow(pending), REMOTE_DELAY);
    return () => {
      window.clearTimeout(localTimer);
      window.clearTimeout(remoteTimer);
    };
  }, [document, loadId, sessionRef]);

  useEffect(() => {
    const flushNow = () => {
      const pending = localPendingRef.current;
      localPendingRef.current = null;
      if (pending) {
        try {
          writeCache(pending);
        } catch (error) {
          console.error(error);
        }
        actionsRef.current.saveLocal(pending);
      }
      remotePendingRef.current.forEach((item) => actionsRef.current.syncRemote(item));
    };
    const handleVisibility = () => {
      if (window.document.visibilityState === 'hidden') flushNow();
    };
    const handleOnline = () => {
      remotePendingRef.current.forEach((item) => actionsRef.current.syncRemote(item));
    };
    const handleOffline = () => {
      if (remotePendingRef.current.has(sessionRef.current)) setStatus('offline');
    };
    window.addEventListener('pagehide', flushNow);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    window.document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.document.removeEventListener('visibilitychange', handleVisibility);
      if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current);
      flushNow();
    };
  }, [sessionRef]);

  const flush = async () => {
    const pending = localPendingRef.current;
    localPendingRef.current = null;
    if (pending) saveLocal(pending);
    remotePendingRef.current.forEach((item) => syncRemote(item));
    await localQueueRef.current;
  };

  const flushBeforeLeave = async () => {
    await flush();
    if (!isOnline() || remotePendingRef.current.size === 0) return;
    await Promise.race([
      remoteQueueRef.current,
      new Promise<void>((resolve) => window.setTimeout(resolve, LEAVE_TIMEOUT)),
    ]);
  };

  return { status, hasLocalError, flush, flushBeforeLeave };
};

export { useAutosave };
