import { useEffect, useRef, useState } from 'react';
import type { DesignDocument } from '../design/types';
import { designStorageUtils } from '../utils/designStorageUtils';

const SAVE_DELAY = 500;

const useAutosave = (document: DesignDocument, loadId: number) => {
  const [hasError, setHasError] = useState(false);
  const baselineRef = useRef({ loadId, document, hasSaved: false });
  const pendingRef = useRef<DesignDocument | null>(null);
  const queueRef = useRef<Promise<void>>(Promise.resolve());

  const save = (next: DesignDocument) => {
    queueRef.current = queueRef.current.then(async () => {
      try {
        await designStorageUtils.saveDocument(next);
        setHasError(false);
      } catch (error) {
        console.error(error);
        setHasError(true);
      }
    });
    return queueRef.current;
  };

  useEffect(() => {
    if (baselineRef.current.loadId !== loadId) {
      baselineRef.current = { loadId, document, hasSaved: false };
      return;
    }
    const baseline = baselineRef.current;
    if (document === baseline.document && !baseline.hasSaved) return;
    baseline.hasSaved = true;
    pendingRef.current = document;
    const timer = window.setTimeout(() => {
      pendingRef.current = null;
      save(document);
    }, SAVE_DELAY);
    return () => {
      window.clearTimeout(timer);
    };
  }, [document, loadId]);

  useEffect(() => {
    const flushNow = () => {
      const pending = pendingRef.current;
      if (!pending) return;
      pendingRef.current = null;
      try {
        designStorageUtils.writeDocument(pending);
      } catch (error) {
        console.error(error);
      }
      save(pending);
    };
    const handleVisibility = () => {
      if (window.document.visibilityState === 'hidden') flushNow();
    };
    window.addEventListener('pagehide', flushNow);
    window.document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      window.removeEventListener('pagehide', flushNow);
      window.document.removeEventListener('visibilitychange', handleVisibility);
      flushNow();
    };
  }, []);

  const flush = async () => {
    const pending = pendingRef.current;
    pendingRef.current = null;
    if (pending) await save(pending);
    else await queueRef.current;
  };

  return { hasError, flush };
};

export { useAutosave };
