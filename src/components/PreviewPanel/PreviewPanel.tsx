import type Konva from 'konva';
import { useId, useState, type RefObject } from 'react';
import { FORMATS } from '../../content/formats';
import { ui } from '../../content/ui';
import { useDesign } from '../../hooks/useDesign';
import { usePageThumbnails } from '../../hooks/usePageThumbnails';
import { usePreviewAccount } from '../../hooks/usePreviewAccount';
import { FeedPreview } from '../FeedPreview/FeedPreview';
import { ProfileGridPreview } from '../ProfileGridPreview/ProfileGridPreview';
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

type PreviewPanelProps = {
  stageRef: RefObject<Konva.Stage | null>;
};

const PreviewPanel = ({ stageRef }: PreviewPanelProps) => {
  const { document, pageCount } = useDesign();
  const pages = usePageThumbnails({ stageRef, document, pageCount, width: PREVIEW_WIDTH });
  const { account, changeAccount, maxLength } = usePreviewAccount();
  const [mode, setMode] = useState<PreviewMode>(document.format === 'story' ? 'story' : 'feed');
  const [hasSafeZones, setHasSafeZones] = useState(true);
  const accountId = useId();
  const { width, height } = FORMATS[document.format];
  const shownAccount = account || TEXTS.accountPlaceholder;
  const isReady = pages.length > 0;

  const renderPreview = () => {
    switch (mode) {
      case 'feed':
        return <FeedPreview pages={pages} ratio={height / width} account={shownAccount} />;
      case 'grid':
        return <ProfileGridPreview cover={pages[0]} isCarousel={pages.length > 1} />;
      case 'story':
        return (
          <StoryPreview
            pages={pages}
            isStoryFormat={document.format === 'story'}
            account={shownAccount}
            hasSafeZones={hasSafeZones}
          />
        );
    }
  };

  const hints: Record<PreviewMode, string> = {
    feed: TEXTS.feedHint,
    grid: TEXTS.gridHint,
    story: hasSafeZones ? TEXTS.safeZonesHint : TEXTS.storyHint,
  };

  return (
    <div className={styles.panel}>
      <Segmented label={TEXTS.mode} value={mode} options={MODE_OPTIONS} onChange={setMode} />
      <div className={styles.field}>
        <label className={styles.label} htmlFor={accountId}>
          {TEXTS.account}
        </label>
        <input
          id={accountId}
          className={styles.input}
          value={account}
          placeholder={TEXTS.accountPlaceholder}
          maxLength={maxLength}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) => changeAccount(event.target.value)}
        />
      </div>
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
      {isReady ? renderPreview() : <p className={styles.loading}>{TEXTS.loading}</p>}
      <p className={styles.hint}>{hints[mode]}</p>
    </div>
  );
};

export { PreviewPanel };
