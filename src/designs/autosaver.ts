import type { DesignSession, SaveStatus } from '../design/types';
import type { PendingSave } from './autosaveTypes';
import { createLocalAutosaver } from './localAutosaver';
import { createRemoteAutosaver, isOnline } from './remoteAutosaver';

const LEAVE_TIMEOUT_MS = 3000;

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

const createAutosaver = ({ sessionRef, previewRef, onStatus, onLocalError }: AutosaverOptions) => {
  const isCurrent = (session: DesignSession) => session === sessionRef.current;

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

  const local = createLocalAutosaver({ onError: onLocalError });
  const remote = createRemoteAutosaver({ setStatus, readPreview });

  const schedule = (pending: PendingSave) => {
    local.schedule(pending);
    remote.schedule(pending);
    setStatus(pending.session, isOnline() ? 'saving' : 'offline');
  };

  const cancelScheduled = () => {
    local.cancel();
    remote.cancel();
  };

  const flush = async () => {
    local.saveNow();
    remote.syncAll();
    await local.wait();
  };

  const flushBeforeLeave = async () => {
    await flush();
    await remote.waitWithin(LEAVE_TIMEOUT_MS);
  };

  const flushOnHide = () => {
    local.saveBeforeHide();
    remote.syncAll();
  };

  const showOfflineIfPending = () => {
    if (remote.hasPending(sessionRef.current)) onStatus('offline');
  };

  const flushIfHidden = () => {
    if (document.visibilityState === 'hidden') flushOnHide();
  };

  const listen = () => {
    const stopWindow = listenTo(window, {
      pagehide: flushOnHide,
      online: remote.syncAll,
      offline: showOfflineIfPending,
    });
    const stopDocument = listenTo(document, { visibilitychange: flushIfHidden });
    return () => {
      stopWindow();
      stopDocument();
      remote.stopRetry();
      flushOnHide();
    };
  };

  return { schedule, cancelScheduled, hasPending: remote.hasPending, flush, flushBeforeLeave, listen };
};

type Autosaver = ReturnType<typeof createAutosaver>;

export { createAutosaver, type Autosaver };
