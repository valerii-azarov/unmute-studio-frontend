import { useCallback, useEffect, useId, useLayoutEffect, useRef, type ReactNode } from 'react';
import { DialogContext } from '../../context/dialogContext';
import { dialogMotionUtils } from '../../transitions/dialogMotionUtils';
import styles from './Dialog.module.scss';

type DialogProps = {
  title: string;
  origin?: HTMLElement | null;
  children: ReactNode;
  onClose: () => void;
};

const Dialog = ({ title, origin = null, children, onClose }: DialogProps) => {
  const titleId = useId();
  const scrimRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const isClosingRef = useRef(false);

  const getParts = useCallback(() => {
    const scrim = scrimRef.current;
    const panel = panelRef.current;
    const surface = surfaceRef.current;
    const content = contentRef.current;
    return scrim && panel && surface && content ? { scrim, panel, surface, content, origin } : null;
  }, [origin]);

  useLayoutEffect(() => {
    const parts = getParts();
    if (!parts) return;

    dialogMotionUtils.open(parts);
    const stopScrollLock = dialogMotionUtils.lockPageScroll(parts);
    return () => {
      stopScrollLock();
      dialogMotionUtils.stop(parts);
    };
  }, [getParts]);

  const close = useCallback(async () => {
    const parts = getParts();
    if (isClosingRef.current) return;

    isClosingRef.current = true;
    if (parts) await dialogMotionUtils.close(parts).catch(console.error);
    onClose();
  }, [getParts, onClose]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [close]);

  return (
    <div className={styles.layer}>
      <div ref={scrimRef} className={styles.scrim} onClick={close} />
      <div ref={panelRef} className={styles.dialog} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div ref={surfaceRef} className={styles.surface} aria-hidden="true" />
        <div ref={contentRef} className={styles.content}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <DialogContext value={close}>{children}</DialogContext>
        </div>
      </div>
    </div>
  );
};

export { Dialog };
