import type Konva from 'konva';
import { useId, useState, type MouseEvent, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { FORMATS } from '../../content/formats';
import { ui } from '../../content/ui';
import { useDesign } from '../../hooks/useDesign';
import { usePageThumbnails } from '../../hooks/usePageThumbnails';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { usePreviewAccount, type PreviewTheme } from '../../hooks/usePreviewAccount';
import { usePreviewCaption } from '../../hooks/usePreviewCaption';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { previewUtils } from '../../utils/previewUtils';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import { DesignsGridPreview } from '../DesignsGridPreview/DesignsGridPreview';
import { FeedPreview } from '../FeedPreview/FeedPreview';
import { FileButton } from '../FileButton/FileButton';
import { PreviewAvatar } from '../PreviewAvatar/PreviewAvatar';
import { ProfileGridPreview } from '../ProfileGridPreview/ProfileGridPreview';
import { ProMark } from '../ProMark/ProMark';
import { Segmented } from '../Segmented/Segmented';
import { StoryPreview } from '../StoryPreview/StoryPreview';
import styles from './PreviewPanel.module.scss';

const TEXTS = ui.freeMode.previewPanel;
const PREVIEW_WIDTH = 600;

type PreviewMode = 'feed' | 'grid' | 'story';

const MODE_OPTIONS: { value: PreviewMode; label: string }[] = [
  { value: 'feed', label: TEXTS.modes.feed },
  { value: 'grid', label: TEXTS.modes.grid },
  { value: 'story', label: TEXTS.modes.story },
];

const THEME_OPTIONS: { value: PreviewTheme; label: string }[] = [
  { value: 'dark', label: TEXTS.themes.dark },
  { value: 'light', label: TEXTS.themes.light },
];

type PreviewPanelProps = {
  stageRef: RefObject<Konva.Stage | null>;
  designId: string;
};

const PreviewPanel = ({ stageRef, designId }: PreviewPanelProps) => {
  const { document, pageCount } = useDesign();
  const access = usePlanAccess();
  const pages = usePageThumbnails({ stageRef, document, pageCount, width: PREVIEW_WIDTH });
  const profile = usePreviewAccount();
  const { caption, changeCaption, maxLength: captionMaxLength } = usePreviewCaption(designId);
  const [mode, setMode] = useState<PreviewMode>(document.format === 'story' ? 'story' : 'feed');
  const [hasSafeZones, setHasSafeZones] = useState(true);
  const [isGridFromDesigns, setIsGridFromDesigns] = useState(false);
  const [dialogOrigin, setDialogOrigin] = useState<HTMLElement | null>(null);
  const accountId = useId();
  const captionId = useId();
  const gridPlan = access.can('profileGrid') ? null : access.getRequiredPlan('profileGrid');
  const isDesignsGrid = isGridFromDesigns && gridPlan === null;
  const { width, height } = FORMATS[document.format];
  const shownAccount = profile.account || TEXTS.accountPlaceholder;
  const isReady = pages.length > 0;
  const captionCounter = TEXTS.captionCounter
    .replace('{length}', String(caption.length))
    .replace('{max}', String(captionMaxLength))
    .replace('{tags}', String(previewUtils.countHashtags(caption)));

  const handleAvatar = async (image: LoadedImage) => {
    const avatar = await previewUtils.createAvatar(image.url);
    if (avatar) profile.changeAvatar(avatar);
  };

  const openDialog = (event: MouseEvent<HTMLButtonElement>) => setDialogOrigin(event.currentTarget);

  const toggleGridPosts = () => {
    if (gridPlan) return access.requestUpgrade('profileGrid');
    setIsGridFromDesigns(!isGridFromDesigns);
  };

  const renderPreview = () => {
    switch (mode) {
      case 'feed':
        return (
          <FeedPreview
            pages={pages}
            ratio={height / width}
            account={shownAccount}
            avatar={profile.avatar}
            caption={caption}
            theme={profile.theme}
          />
        );
      case 'grid': {
        const grid = {
          cover: pages[0],
          isCarousel: pages.length > 1,
          account: shownAccount,
          avatar: profile.avatar,
          theme: profile.theme,
        };
        if (isDesignsGrid) return <DesignsGridPreview designId={designId} {...grid} />;
        return <ProfileGridPreview {...grid} posts={[]} position={0} />;
      }
      case 'story':
        return (
          <StoryPreview
            pages={pages}
            isStoryFormat={document.format === 'story'}
            account={shownAccount}
            avatar={profile.avatar}
            hasSafeZones={hasSafeZones}
          />
        );
    }
  };

  const hints: Record<PreviewMode, string> = {
    feed: TEXTS.feedHint,
    grid: isDesignsGrid ? TEXTS.gridPostsHint : TEXTS.gridHint,
    story: hasSafeZones ? TEXTS.safeZonesHint : TEXTS.storyHint,
  };

  return (
    <div className={styles.panel}>
      <Segmented label={TEXTS.mode} value={mode} options={MODE_OPTIONS} onChange={setMode} />
      {mode !== 'story' && (
        <Segmented label={TEXTS.theme} value={profile.theme} options={THEME_OPTIONS} onChange={profile.changeTheme} />
      )}
      <div className={styles.field}>
        <label className={styles.label} htmlFor={accountId}>
          {TEXTS.account}
        </label>
        <div className={styles.accountRow}>
          <PreviewAvatar account={shownAccount} avatar={profile.avatar} className={styles.avatar} />
          <input
            id={accountId}
            className={styles.input}
            value={profile.account}
            placeholder={TEXTS.accountPlaceholder}
            maxLength={profile.maxLength}
            autoComplete="off"
            spellCheck={false}
            onChange={(event) => profile.changeAccount(event.target.value)}
          />
        </div>
        <div className={styles.avatarActions}>
          <FileButton className={styles.smallButton} onImage={(image) => void handleAvatar(image)}>
            {TEXTS.avatarUpload}
          </FileButton>
          {profile.avatar && (
            <button type="button" className={styles.smallButton} onClick={() => profile.changeAvatar(null)}>
              {TEXTS.avatarRemove}
            </button>
          )}
        </div>
      </div>
      {mode === 'feed' && (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={captionId}>
            {TEXTS.captionLabel}
          </label>
          <textarea
            id={captionId}
            className={styles.textarea}
            value={caption}
            rows={3}
            placeholder={TEXTS.captionPlaceholder}
            maxLength={captionMaxLength}
            onChange={(event) => changeCaption(event.target.value)}
          />
          <span className={styles.counter}>{captionCounter}</span>
        </div>
      )}
      {mode === 'grid' && (
        <button type="button" className={styles.toggle} aria-pressed={isDesignsGrid} onClick={toggleGridPosts}>
          <span className={styles.check} aria-hidden="true" />
          {TEXTS.gridPosts}
          {gridPlan && <ProMark plan={gridPlan} />}
        </button>
      )}
      {mode === 'story' && (
        <button
          type="button"
          className={styles.toggle}
          aria-pressed={hasSafeZones}
          onClick={() => setHasSafeZones(!hasSafeZones)}
        >
          <span className={styles.check} aria-hidden="true" />
          {TEXTS.safeZones}
        </button>
      )}
      {isReady && (
        <button type="button" className={styles.openButton} onClick={openDialog}>
          {TEXTS.openLarge}
        </button>
      )}
      {isReady ? renderPreview() : <p className={styles.loading}>{TEXTS.loading}</p>}
      <p className={styles.hint}>{hints[mode]}</p>
      <p className={styles.hint}>{TEXTS.avatarHint}</p>
      {dialogOrigin &&
        isReady &&
        createPortal(
          <Dialog title={TEXTS.dialogTitle} origin={dialogOrigin} onClose={() => setDialogOrigin(null)}>
            <div className={styles.dialogBody}>
              <Segmented label={TEXTS.mode} value={mode} options={MODE_OPTIONS} onChange={setMode} />
              {renderPreview()}
              <DialogCloseButton className={styles.openButton}>{TEXTS.closeDialog}</DialogCloseButton>
            </div>
          </Dialog>,
          window.document.body,
        )}
    </div>
  );
};

export { PreviewPanel };
