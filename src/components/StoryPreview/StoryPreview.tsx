import { useState, type MouseEvent } from 'react';
import { ui } from '../../content/ui';
import { PreviewAvatar } from '../PreviewAvatar/PreviewAvatar';
import { SocialIcon } from '../SocialIcon/SocialIcon';
import styles from './StoryPreview.module.scss';

const TEXTS = ui.freeMode.previewPanel;
const HALF = 0.5;

type StoryPreviewProps = {
  pages: string[];
  isStoryFormat: boolean;
  account: string;
  avatar: string | null;
  hasSafeZones: boolean;
};

const StoryPreview = ({ pages, isStoryFormat, account, avatar, hasSafeZones }: StoryPreviewProps) => {
  const [index, setIndex] = useState(0);
  const current = Math.min(index, pages.length - 1);

  const handleTap = (event: MouseEvent<HTMLButtonElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const isNext = (event.clientX - rect.left) / rect.width > HALF;
    const target = isNext ? current + 1 : current - 1;
    setIndex(Math.max(0, Math.min(target, pages.length - 1)));
  };

  return (
    <div className={styles.story}>
      <img className={isStoryFormat ? styles.full : styles.card} src={pages[current]} alt="" draggable={false} />
      {hasSafeZones && (
        <>
          <span className={styles.safeTop} aria-hidden="true" />
          <span className={styles.safeBottom} aria-hidden="true" />
        </>
      )}
      <div className={styles.progress} aria-hidden="true">
        {pages.map((_, barIndex) => (
          <span key={barIndex} className={styles.bar} data-done={barIndex <= current} />
        ))}
      </div>
      <div className={styles.head}>
        <PreviewAvatar account={account} avatar={avatar} className={styles.avatar} />
        <span className={styles.account}>{account}</span>
        <span className={styles.time}>{TEXTS.time}</span>
      </div>
      <button type="button" className={styles.tap} aria-label={TEXTS.next} onClick={handleTap} />
      <div className={styles.foot}>
        <span className={styles.reply}>{TEXTS.storyReply}</span>
        <SocialIcon name="heart" />
        <SocialIcon name="send" />
      </div>
    </div>
  );
};

export { StoryPreview };
