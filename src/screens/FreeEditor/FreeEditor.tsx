import { useEffect } from 'react';
import { DesignNotFound } from '../../components/DesignNotFound/DesignNotFound';
import { EditorLoading } from '../../components/EditorLoading/EditorLoading';
import { FreeEditorWorkspace, type EditorClassNames } from '../../components/FreeEditorWorkspace/FreeEditorWorkspace';
import { DesignProvider } from '../../context/DesignProvider';
import type { SaveStatus } from '../../design/types';
import { useAuth } from '../../hooks/useAuth';
import { fontCatalog } from '../../design/fontCatalog';
import { useFontsReady } from '../../hooks/useFontsReady';
import { fontUtils } from '../../utils/fontUtils';
import { useOpenedDesign } from '../../hooks/useOpenedDesign';

type FreeEditorProps = {
  designId: string;
  classNames: EditorClassNames;
  onSaveStatusChange: (status: SaveStatus | null) => void;
  onTitleChange: (title: string) => void;
  onLeaveReady: (leave: (() => Promise<void>) | null) => void;
  onHome: () => void;
};

const FreeEditor = ({
  designId,
  classNames,
  onSaveStatusChange,
  onTitleChange,
  onLeaveReady,
  onHome,
}: FreeEditorProps) => {
  const { user } = useAuth();
  const restored = useOpenedDesign(user?.uid ?? null, designId);
  const opened = restored.opened;
  const isFontsReady = useFontsReady(opened ? fontUtils.getDocumentFonts(opened.document) : fontCatalog.BASE_FONTS);
  const title = opened?.session.title ?? '';

  useEffect(() => {
    onTitleChange(title);
  }, [title, onTitleChange]);

  if (!isFontsReady || !restored.isReady) return <EditorLoading className={classNames.stage} />;

  if (!opened) return <DesignNotFound className={classNames.stage} onBack={onHome} />;

  return (
    <DesignProvider createInitialDocument={() => opened.document}>
      <FreeEditorWorkspace
        initialSession={opened.session}
        classNames={classNames}
        onSaveStatusChange={onSaveStatusChange}
        onLeaveReady={onLeaveReady}
      />
    </DesignProvider>
  );
};

export { FreeEditor };
