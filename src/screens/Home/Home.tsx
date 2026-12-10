import { useState, type MouseEvent } from 'react';
import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { SoundWave } from '../../brand/SoundWave/SoundWave';
import { ConfirmDialog } from '../../components/ConfirmDialog/ConfirmDialog';
import { DesignFilter } from '../../components/DesignFilter/DesignFilter';
import { DesignGrid } from '../../components/DesignGrid/DesignGrid';
import { HomeDialogs } from '../../components/HomeDialogs/HomeDialogs';
import { HudFrame } from '../../components/HudFrame/HudFrame';
import { ReactiveWave } from '../../components/ReactiveWave/ReactiveWave';
import { TemplateRail } from '../../components/TemplateRail/TemplateRail';
import { Topbar } from '../../components/Topbar/Topbar';
import { UserMenu } from '../../components/UserMenu/UserMenu';
import { UserTemplateRail } from '../../components/UserTemplateRail/UserTemplateRail';
import { ui } from '../../content/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDesigns, type DesignsStatus } from '../../hooks/useDesigns';
import { useHomeActions } from '../../hooks/useHomeActions';
import { useIsScrolled } from '../../hooks/useIsScrolled';
import { usePreloadEditor } from '../../hooks/usePreloadEditor';
import { useUserTemplateActions } from '../../hooks/useUserTemplateActions';
import { routeUtils } from '../../routes/utils/routeUtils';
import { authUtils } from '../../utils/authUtils';
import { homeUtils, type DesignFilter as Filter } from './utils/homeUtils';
import styles from './Home.module.scss';

const FOOTER_WAVE = { bars: 9, height: 20, barWidth: 3, gap: 3 };
const HERO_WAVE = { barWidth: 3, gap: 7 };
const STATUS_TEXT: Record<DesignsStatus, string> = {
  loading: ui.home.statusSyncing,
  ready: ui.home.statusCloud,
  offline: ui.home.statusOffline,
};

const Home = () => {
  const { user } = useAuth();
  const library = useDesigns();
  const { status, designs, refresh } = library;
  const actions = useHomeActions(library);
  const userTemplates = useUserTemplateActions({
    createFromDocument: library.createFromDocument,
    openDesign: actions.openDesign,
  });
  const templateTexts = ui.home.userTemplates;
  const hasUserTemplates = userTemplates.templates.length > 0;
  const actionError = actions.actionError ?? userTemplates.error;
  const libraryEyebrow = hasUserTemplates ? ui.home.libraryEyebrowAfterTemplates : ui.home.libraryEyebrow;
  const [filter, setFilter] = useState<Filter>('all');
  const isScrolled = useIsScrolled();
  const [isEntering] = useState(status === 'loading');
  const isLoading = status === 'loading';
  const hasDesigns = !isLoading && designs.length > 0;
  const firstName = user ? authUtils.getFirstName(user.displayName, user.email) : '';
  const visibleDesigns = homeUtils.applyFilter(designs, filter);
  const statusClassName = status === 'ready' ? styles.statusOn : styles.status;

  usePreloadEditor();

  const handleCreate = (event: MouseEvent<HTMLButtonElement>) => actions.openCreate(undefined, event.currentTarget);

  const handleOpenClassic = () => routeUtils.openFromHome({ name: 'classic', params: {} });

  const renderCreateButton = (className: string) => (
    <button type="button" className={className} onClick={handleCreate}>
      <span className={styles.createPlus} aria-hidden="true" />
      <span className={styles.createLabel}>{ui.home.create}</span>
    </button>
  );

  return (
    <div className={styles.home} data-screen="home">
      <header className={styles.topbar} data-scrolled={isScrolled}>
        <div className={styles.topbarInner}>
          <Topbar />
          <UserMenu />
        </div>
      </header>

      <main className={styles.main}>
        <section className={styles.hero}>
          <HudFrame />
          <div className={styles.meta}>
            <span className={styles.index}>{ui.home.index}</span>
            <span className={statusClassName} role="status">
              <span className={styles.statusDot} aria-hidden="true" />
              {STATUS_TEXT[status]}
            </span>
          </div>
          <div className={styles.heroBody}>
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
            {renderCreateButton(styles.create)}
          </div>
          <ReactiveWave {...HERO_WAVE} className={styles.wave} />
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

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Eyebrow marked className={styles.eyebrow}>
              {ui.home.startEyebrow}
            </Eyebrow>
            <span className={styles.rule} aria-hidden="true" />
            <p className={styles.sectionHint}>{ui.home.startHint}</p>
          </div>
          <TemplateRail onSelect={actions.openCreate} />
        </section>

        {hasUserTemplates && (
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <Eyebrow marked className={styles.eyebrow}>
                {templateTexts.eyebrow}
              </Eyebrow>
              <span className={styles.rule} aria-hidden="true" />
              <p className={styles.sectionHint}>{templateTexts.hint}</p>
            </div>
            <UserTemplateRail
              templates={userTemplates.templates}
              busyId={userTemplates.busyId}
              onUse={userTemplates.createFromTemplate}
              onRemove={userTemplates.startRemove}
            />
          </section>
        )}

        <section className={styles.section}>
          <div className={styles.sectionHeader}>
            <Eyebrow marked className={styles.eyebrow}>
              {libraryEyebrow}
            </Eyebrow>
            <span className={styles.rule} aria-hidden="true" />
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
          <p className={styles.slogan}>
            {ui.home.sloganLead} <span className={styles.sloganAccent}>{ui.home.sloganAccent}</span>
          </p>
          <div className={styles.footerRow}>
            <a className={styles.instagram} href={ui.instagramUrl} target="_blank" rel="noreferrer">
              <SoundWave {...FOOTER_WAVE} />
              <span className={styles.instagramText}>
                <span className={styles.instagramLabel}>{ui.home.followLabel}</span>
                <span className={styles.instagramHandle}>{ui.instagram}</span>
              </span>
              <span className={styles.instagramArrow} aria-hidden="true" />
            </a>
            <button type="button" className={styles.classic} onClick={handleOpenClassic}>
              {ui.home.classic}
            </button>
          </div>
        </footer>
      </main>

      <div className={styles.dock}>{renderCreateButton(styles.dockButton)}</div>

      <HomeDialogs
        dialog={actions.dialog}
        error={actions.dialogError}
        isWorking={actions.isWorking}
        onCreate={actions.createDesign}
        onRename={actions.saveTitle}
        onRemove={actions.confirmRemove}
        onClose={actions.closeDialog}
      />

      {userTemplates.removing && (
        <ConfirmDialog
          title={templateTexts.removeTitle}
          text={templateTexts.removeText}
          confirmLabel={templateTexts.removeConfirm}
          cancelLabel={ui.home.cancel}
          onConfirm={userTemplates.confirmRemove}
          onCancel={userTemplates.cancelRemove}
        />
      )}
    </div>
  );
};

export { Home };
