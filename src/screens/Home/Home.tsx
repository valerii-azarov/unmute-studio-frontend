import { useEffect } from 'react';
import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { DesignGrid } from '../../components/DesignGrid/DesignGrid';
import { HomeDialogs } from '../../components/HomeDialogs/HomeDialogs';
import { Topbar } from '../../components/Topbar/Topbar';
import { UserMenu } from '../../components/UserMenu/UserMenu';
import { ui } from '../../content/ui';
import { useDesigns } from '../../hooks/useDesigns';
import { useHomeActions } from '../../hooks/useHomeActions';
import { screens } from '../../routes/screens';
import { routeUtils } from '../../routes/utils/routeUtils';
import { prefetchUtils } from '../../utils/prefetchUtils';
import styles from './Home.module.scss';

const preloadEditor = () => {
  const promise = screens.DesignEditor.preload().catch((error: unknown) => console.error(error));
  prefetchUtils.remember(prefetchUtils.editorKey(), promise);
};

const Home = () => {
  const library = useDesigns();
  const { status, designs, refresh } = library;
  const actions = useHomeActions(library);
  const isLoading = status === 'loading';

  useEffect(() => {
    preloadEditor();
  }, []);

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
              {!isLoading && designs.length > 0 && <span className={styles.count}>{designs.length}</span>}
            </h1>
          </div>
          <button type="button" className={styles.create} onClick={actions.openCreate}>
            <span className={styles.createPlus} aria-hidden="true" />
            {ui.home.create}
          </button>
        </section>

        {status === 'offline' && (
          <div className={styles.notice} role="status">
            <span className={styles.noticeText}>{ui.home.offline}</span>
            <button type="button" className={styles.noticeButton} onClick={refresh}>
              {ui.home.retry}
            </button>
          </div>
        )}

        {actions.actionError && (
          <p className={styles.error} role="alert">
            {actions.actionError}
          </p>
        )}

        <DesignGrid
          designs={designs}
          isLoading={isLoading}
          busyId={actions.busyId}
          onOpen={actions.openDesign}
          onRename={actions.startRename}
          onDuplicate={actions.duplicateDesign}
          onRemove={actions.startRemove}
        />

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

      <HomeDialogs
        dialog={actions.dialog}
        error={actions.dialogError}
        isWorking={actions.isWorking}
        onCreate={actions.createDesign}
        onRename={actions.saveTitle}
        onRemove={actions.confirmRemove}
        onClose={actions.closeDialog}
      />
    </div>
  );
};

export { Home };
