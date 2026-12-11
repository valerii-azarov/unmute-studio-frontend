import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type { CloudAccess, DesignDocument, DesignSession, SaveStatus } from '../design/types';
import { createAutosaver, type Autosaver } from '../designs/autosaver';

type AutosaveOptions = {
  document: DesignDocument;
  loadId: number;
  sessionRef: RefObject<DesignSession>;
  getPreview: () => string | null;
  cloudAccess: CloudAccess;
};

const consumePendingSync = (session: DesignSession) => {
  const isRequested = session.pendingSync;
  session.pendingSync = false;
  return isRequested;
};

const useAutosave = ({ document, loadId, sessionRef, getPreview, cloudAccess }: AutosaveOptions) => {
  const [status, setStatus] = useState<SaveStatus>('saved');
  const [hasLocalError, setHasLocalError] = useState(false);
  const previewRef = useRef(getPreview);
  const cloudAccessRef = useRef(cloudAccess);
  const baselineRef = useRef({ loadId, document, hasChanged: false });
  const autosaverRef = useRef<Autosaver | null>(null);

  const getAutosaver = useCallback(() => {
    autosaverRef.current ??= createAutosaver({
      sessionRef,
      previewRef,
      cloudAccessRef,
      onStatus: setStatus,
      onLocalError: setHasLocalError,
    });
    return autosaverRef.current;
  }, [sessionRef]);

  useEffect(() => {
    previewRef.current = getPreview;
  });

  useEffect(() => {
    cloudAccessRef.current = cloudAccess;
    getAutosaver().applyCloudAccess();
  }, [cloudAccess, getAutosaver]);

  useEffect(() => {
    const autosaver = getAutosaver();
    const session = sessionRef.current;
    if (baselineRef.current.loadId !== loadId) {
      baselineRef.current = { loadId, document, hasChanged: false };
      if (!session.pendingSync) setStatus(autosaver.hasPending(session) ? 'saving' : 'saved');
    }
    const baseline = baselineRef.current;
    const isSaveRequested = consumePendingSync(session);
    if (isSaveRequested || document !== baseline.document) baseline.hasChanged = true;
    if (!baseline.hasChanged) return;

    autosaver.schedule({ session, document });
    return autosaver.cancelScheduled;
  }, [document, getAutosaver, loadId, sessionRef]);

  useEffect(() => getAutosaver().listen(), [getAutosaver]);

  return {
    status,
    hasLocalError,
    flush: () => getAutosaver().flush(),
    flushBeforeLeave: () => getAutosaver().flushBeforeLeave(),
  };
};

export { useAutosave };
