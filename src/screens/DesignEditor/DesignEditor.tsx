import { Suspense, useCallback, useRef, useState } from 'react';
import { EditorHeader } from '../../components/EditorHeader/EditorHeader';
import { ui } from '../../content/ui';
import type { SaveStatus } from '../../design/types';
import { lazyScreenUtils } from '../../routes/utils/lazyScreenUtils';
import { routeUtils } from '../../routes/utils/routeUtils';
import styles from './DesignEditor.module.scss';

const FreeEditor = lazyScreenUtils.lazyScreen(() => import('../FreeEditor/FreeEditor'), 'FreeEditor');

FreeEditor.preload().catch((error: unknown) => console.error(error));

type DesignEditorProps = {
  designId: string;
};

const DesignEditor = ({ designId }: DesignEditorProps) => {
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);
  const [title, setTitle] = useState('');
  const [isLeaving, setIsLeaving] = useState(false);
  const leaveRef = useRef<(() => Promise<void>) | null>(null);

  const setLeave = useCallback((leave: (() => Promise<void>) | null) => {
    leaveRef.current = leave;
  }, []);

  const handleBack = async () => {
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
    <div className={styles.editor} aria-busy={isLeaving} data-screen="design">
      <header className={styles.topbar}>
        <EditorHeader title={title || ui.home.untitled} isBeta saveStatus={saveStatus} onBack={handleBack} />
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
          onTitleChange={setTitle}
          onLeaveReady={setLeave}
          onHome={handleBack}
        />
      </Suspense>
    </div>
  );
};

export { DesignEditor };
