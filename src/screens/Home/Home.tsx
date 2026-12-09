import { useEffect, useState } from 'react';
import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { SoundWave } from '../../brand/SoundWave/SoundWave';
import { DesignFilter } from '../../components/DesignFilter/DesignFilter';
import { DesignGrid } from '../../components/DesignGrid/DesignGrid';
import { HomeDialogs } from '../../components/HomeDialogs/HomeDialogs';
import { TemplateRail } from '../../components/TemplateRail/TemplateRail';
import { Topbar } from '../../components/Topbar/Topbar';
import { UserMenu } from '../../components/UserMenu/UserMenu';
import { ui } from '../../content/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDesigns } from '../../hooks/useDesigns';
import { useHomeActions } from '../../hooks/useHomeActions';
import { screens } from '../../routes/screens';
import { routeUtils } from '../../routes/utils/routeUtils';
import { authUtils } from '../../utils/authUtils';
import { prefetchUtils } from '../../utils/prefetchUtils';
import { homeUtils, type DesignFilter as Filter } from './utils/homeUtils';
import styles from './Home.module.scss';

const FOOTER_WAVE = { bars: 9, height: 20, barWidth: 3, gap: 3 };

const preloadEditor = () => {
  const promise = screens.DesignEditor.preload().catch((error: unknown) => console.error(error));
  prefetchUtils.remember(prefetchUtils.editorKey(), promise);
};

const Home = () => {
  const { user } = useAuth();
  const library = useDesigns();
  const { status, designs, refresh } = library;
  const actions = useHomeActions(library);
  const [filter, setFilter] = useState<Filter>('all');
  const [isEntering] = useState(status === 'loading');
  const isLoading = status === 'loading';
  const hasDesigns = !isLoading && designs.length > 0;
  const firstName = user ? authUtils.getFirstName(user.displayName, user.email) : '';
  const visibleDesigns = homeUtils.applyFilter(designs, filter);

  useEffect(() => {
    preloadEditor();
  }, []);

  const createButton = (className: string) => (
    <button type="button" className={className} onClick={(event) => actions.openCreate(undefined, event.currentTarget)}>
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
        <section className={styles.hero}>
          {hasDesigns && (
            <span className={styles.heroNumber} aria-hidden="true">
              {homeUtils.getCountLabel(designs.length)}
            </span>
          )}
          <div className={styles.heading}>
            {firstName && (
              <p className={styles.greeting}>
                {ui.home.greeting}, {firstName}
              </p>
            )}
            <h1 className={styles.title}>{ui.home.title}</h1>
            <p className={styles.stats}>{hasDesigns ? homeUtils.getStats(designs) : ui.home.eyebrow}</p>
          </div>
          {createButton(styles.create)}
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

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Eyebrow marked className={styles.eyebrow}>
              {ui.home.startEyebrow}
            </Eyebrow>
            <p className={styles.sectionHint}>{ui.home.startHint}</p>
          </div>
          <TemplateRail onSelect={actions.openCreate} />
        </section>

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Eyebrow marked className={styles.eyebrow}>
              {ui.home.libraryEyebrow}
            </Eyebrow>
            {hasDesigns && (
              <DesignFilter value={filter} counts={homeUtils.getFilterCounts(designs)} onChange={setFilter} />
            )}
          </div>
          <DesignGrid
            designs={visibleDesigns}
            isLoading={isLoading}
            isEntering={isEntering}
            emptyText={hasDesigns ? ui.home.filteredEmpty : undefined}
            busyId={actions.busyId}
            onOpen={actions.openDesign}
            onRename={actions.startRename}
            onDuplicate={actions.duplicateDesign}
            onRemove={actions.startRemove}
          />
        </section>

        <footer className={styles.footer}>
          <div className={styles.signature}>
            <SoundWave {...FOOTER_WAVE} />
            <span className={styles.slogan}>{ui.home.slogan}</span>
          </div>
          <button
            type="button"
            className={styles.classic}
            onClick={() => routeUtils.openFromHome({ name: 'classic', params: {} })}
          >
            {ui.home.classic}
          </button>
        </footer>
      </main>

      <div className={styles.dock}>{createButton(styles.dockButton)}</div>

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
