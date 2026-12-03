import { useCallback, useEffect, useState } from 'react';
import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DesignCard } from '../../components/DesignCard/DesignCard';
import { NewDesignDialog } from '../../components/NewDesignDialog/NewDesignDialog';
import { RenameDialog } from '../../components/RenameDialog/RenameDialog';
import { Topbar } from '../../components/Topbar/Topbar';
import { UserMenu } from '../../components/UserMenu/UserMenu';
import type { Format, TemplateId } from '../../content/types';
import { ui } from '../../content/ui';
import type { DesignSummary } from '../../design/types';
import { useColumnCount, type ColumnBreakpoint } from '../../hooks/useColumnCount';
import { useDesigns } from '../../hooks/useDesigns';
import { designCloudUtils } from '../../utils/designCloudUtils';
import { screens } from '../../routes/screens';
import { routeUtils } from '../../routes/utils/routeUtils';
import { prefetchUtils } from '../../utils/prefetchUtils';
import { homeUtils } from './utils/homeUtils';
import styles from './Home.module.scss';

const SKELETON_COUNT = 4;
const MOBILE_COLUMNS = 2;
const COLUMN_BREAKPOINTS: ColumnBreakpoint[] = [
  { minWidth: 900, columns: 4 },
  { minWidth: 640, columns: 3 },
];

const getErrorText = (error: unknown) => {
  return designCloudUtils.isNetworkError(error) ? ui.home.errors.network : ui.home.errors.generic;
};

const preloadEditor = () => {
  const promise = screens.DesignEditor.preload().catch((error: unknown) => console.error(error));
  prefetchUtils.remember(prefetchUtils.editorKey(), promise);
};

const Home = () => {
  const { status, designs, refresh, prefetch, create, rename, duplicate, remove } = useDesigns();
  const columnCount = useColumnCount(COLUMN_BREAKPOINTS, MOBILE_COLUMNS);
  const columns = homeUtils.distributeColumns(designs, columnCount);

  useEffect(() => {
    preloadEditor();
  }, []);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [renaming, setRenaming] = useState<DesignSummary | null>(null);
  const [removing, setRemoving] = useState<DesignSummary | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [isWorking, setIsWorking] = useState(false);
  const [dialogError, setDialogError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const openDesign = (design: DesignSummary) => {
    prefetch(design.id);
    routeUtils.openFromHome({ name: 'design', params: { id: design.id } });
  };

  const closeCreate = useCallback(() => {
    setIsCreateOpen(false);
    setDialogError(null);
  }, []);

  const closeRename = useCallback(() => {
    setRenaming(null);
    setDialogError(null);
  }, []);

  const closeRemove = useCallback(() => setRemoving(null), []);

  const createDesign = async (options: { template: TemplateId; format: Format }) => {
    setIsWorking(true);
    setDialogError(null);
    try {
      const created = await create(options);
      setIsCreateOpen(false);
      prefetch(created.id);
      routeUtils.openFromHome({ name: 'design', params: { id: created.id } });
    } catch (error) {
      console.error(error);
      setDialogError(getErrorText(error));
    } finally {
      setIsWorking(false);
    }
  };

  const saveTitle = async (title: string) => {
    if (!renaming) return;
    setIsWorking(true);
    setDialogError(null);
    try {
      await rename(renaming.id, title);
      setRenaming(null);
    } catch (error) {
      console.error(error);
      setDialogError(getErrorText(error));
    } finally {
      setIsWorking(false);
    }
  };

  const runOnCard = async (design: DesignSummary, action: (id: string) => Promise<unknown>) => {
    setBusyId(design.id);
    setActionError(null);
    try {
      await action(design.id);
    } catch (error) {
      console.error(error);
      setActionError(getErrorText(error));
    } finally {
      setBusyId(null);
    }
  };

  const confirmRemove = () => {
    if (!removing) return;
    const design = removing;
    setRemoving(null);
    runOnCard(design, remove);
  };

  const createButton = (
    <button type="button" className={styles.create} onClick={() => setIsCreateOpen(true)}>
      <span className={styles.createPlus} aria-hidden="true" />
      {ui.home.create}
    </button>
  );

  return (
    <div className={styles.home} data-screen="home">
      <header className={styles.topbar}>
        <Topbar />
        <UserMenu />
      </header>

      <main className={styles.main}>
        <section className={styles.intro}>
          <div className={styles.heading}>
            <Eyebrow marked className={styles.eyebrow}>
              {ui.home.eyebrow}
            </Eyebrow>
            <h1 className={styles.title}>
              {ui.home.title}
              {status !== 'loading' && designs.length > 0 && <span className={styles.count}>{designs.length}</span>}
            </h1>
          </div>
          {createButton}
        </section>

        {status === 'offline' && (
          <div className={styles.notice} role="status">
            <span className={styles.noticeText}>{ui.home.offline}</span>
            <button type="button" className={styles.noticeButton} onClick={refresh}>
              {ui.home.retry}
            </button>
          </div>
        )}

        {actionError && (
          <p className={styles.error} role="alert">
            {actionError}
          </p>
        )}

        {status === 'loading' ? (
          <div className={styles.grid} aria-busy="true">
            {Array.from({ length: SKELETON_COUNT }, (_, index) => (
              <div key={index} className={styles.skeleton} />
            ))}
          </div>
        ) : designs.length === 0 ? (
          <section className={styles.empty}>
            <span className={styles.emptyNumber} aria-hidden="true">
              00
            </span>
            <h2 className={styles.emptyTitle}>{ui.home.emptyTitle}</h2>
            <p className={styles.emptyText}>{ui.home.emptyText}</p>
          </section>
        ) : (
          <div className={styles.masonry} style={{ '--columns': columnCount }}>
            {columns.map((column, columnIndex) => (
              <div key={columnIndex} className={styles.column}>
                {column.map((design) => (
                  <DesignCard
                    key={design.id}
                    design={design}
                    isBusy={busyId === design.id}
                    onOpen={openDesign}
                    onRename={setRenaming}
                    onDuplicate={(item) => runOnCard(item, duplicate)}
                    onRemove={setRemoving}
                  />
                ))}
              </div>
            ))}
          </div>
        )}

        <footer className={styles.footer}>
          <button
            type="button"
            className={styles.classic}
            onClick={() => routeUtils.openFromHome({ name: 'classic', params: {} })}
          >
            {ui.home.classic}
          </button>
        </footer>
      </main>

      {isCreateOpen && (
        <NewDesignDialog error={dialogError} isCreating={isWorking} onCreate={createDesign} onClose={closeCreate} />
      )}

      {renaming && (
        <RenameDialog
          title={renaming.title}
          error={dialogError}
          isSaving={isWorking}
          onSave={saveTitle}
          onClose={closeRename}
        />
      )}

      {removing && (
        <ConfirmDialog
          title={ui.home.removeDialog.title}
          text={ui.home.removeDialog.text}
          confirmLabel={ui.home.removeDialog.confirm}
          cancelLabel={ui.home.cancel}
          onConfirm={confirmRemove}
          onCancel={closeRemove}
        />
      )}
    </div>
  );
};

export { Home };
