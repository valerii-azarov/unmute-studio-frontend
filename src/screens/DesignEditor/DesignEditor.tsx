import { Suspense, useState } from 'react';
import { EditorHeader } from '../../components/EditorHeader/EditorHeader';
import { EditorLoading } from '../../components/EditorLoading/EditorLoading';
import { ProBadge } from '../../components/ProBadge/ProBadge';
import { UpgradePrompt } from '../../components/UpgradePrompt/UpgradePrompt';
import { ui } from '../../content/ui';
import type { SaveStatus } from '../../design/types';
import { useLeaveEditor } from '../../hooks/useLeaveEditor';
import { lazyScreenUtils } from '../../routes/utils/lazyScreenUtils';
import { upgradeStore } from '../../subscription/upgradeStore';
import styles from './DesignEditor.module.scss';

const FreeEditor = lazyScreenUtils.lazyScreen(() => import('../FreeEditor/FreeEditor'), 'FreeEditor');

FreeEditor.preload().catch((error: unknown) => console.error(error));

type DesignEditorProps = {
  designId: string;
};

const DesignEditor = ({ designId }: DesignEditorProps) => {
  const [saveStatus, setSaveStatus] = useState<SaveStatus | null>(null);
  const [title, setTitle] = useState('');
  const editor = useLeaveEditor();

  const handleOpenPlans = () => editor.leaveTo({ name: 'subscription', params: {} });

  return (
    <div className={styles.editor} aria-busy={editor.isLeaving} data-screen="design">
      <header className={styles.topbar}>
        <EditorHeader
          title={title || ui.home.untitled}
          isBeta
          saveStatus={saveStatus}
          onBack={editor.leave}
          onDeviceStatusClick={() => upgradeStore.request('cloudDesigns')}
        />
        <ProBadge onOpenPlans={handleOpenPlans} />
      </header>
      <UpgradePrompt />

      <Suspense fallback={<EditorLoading className={styles.stage} />}>
        <FreeEditor
          designId={designId}
          classNames={{
            stage: styles.stage,
            rail: styles.rail,
            panel: styles.panel,
            properties: styles.properties,
            actions: styles.actions,
          }}
          onSaveStatusChange={setSaveStatus}
          onTitleChange={setTitle}
          onLeaveReady={editor.setLeave}
          onHome={editor.leave}
        />
      </Suspense>
    </div>
  );
};

export { DesignEditor };
