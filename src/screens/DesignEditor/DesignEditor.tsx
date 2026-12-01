import { lazy, Suspense, useCallback, useRef, useState } from 'react';
import { Topbar } from '../../components/Topbar/Topbar';
import { UserMenu } from '../../components/UserMenu/UserMenu';
import { ui } from '../../content/ui';
import type { SaveStatus } from '../../design/types';
import { routeUtils } from '../../utils/routeUtils';
import styles from './DesignEditor.module.scss';

const FreeEditor = lazy(() => {
  return import('../FreeEditor/FreeEditor').then((module) => ({ default: module.FreeEditor }));
});

type DesignEditorProps = {
  designId: string;
};

const DesignEditor = ({ designId }: DesignEditorProps) => {
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveRef = useRef<(() => Promise<void>) | null>(null);

  const setLeave = useCallback((leave: (() => Promise<void>) | null) => {
    leaveRef.current = leave;
  }, []);

  const goHome = async () => {
    if (isLeaving) return;
    setIsLeaving(true);
    try {
      await leaveRef.current?.();
    } catch (error) {
      console.error(error);
    }
    routeUtils.goHome();
  };

  return (
    <div className={styles.editor} aria-busy={isLeaving}>
      <header className={styles.topbar}>
        <Topbar saveStatus={saveStatus} onHome={goHome} />
        <UserMenu />
      </header>

      <Suspense
        fallback={
          <section className={styles.stage} aria-label={ui.previewLabel}>
            <p className={styles.loading}>{ui.freeMode.loading}</p>
          </section>
        }
      >
        <FreeEditor
          designId={designId}
          classNames={{ stage: styles.stage, panel: styles.panel, actions: styles.actions }}
          onSaveStatusChange={setSaveStatus}
          onLeaveReady={setLeave}
          onHome={goHome}
        />
      </Suspense>
    </div>
  );
};

export { DesignEditor };
