import { useState } from 'react';
import { ui } from '../../content/ui';
import { SocialIcon } from '../SocialIcon/SocialIcon';
import styles from './FeedPreview.module.scss';

const TEXTS = ui.freeMode.previewPanel;
const MAX_FEED_RATIO = 1.25;

type FeedPreviewProps = {
  pages: string[];
  ratio: number;
  account: string;
};

const FeedPreview = ({ pages, ratio, account }: FeedPreviewProps) => {
  const [index, setIndex] = useState(0);
  const current = Math.min(index, pages.length - 1);
  const hasPages = pages.length > 1;
  const mediaStyle = { aspectRatio: `1 / ${Math.min(ratio, MAX_FEED_RATIO)}` };
  const counter = `${current + 1}/${pages.length}`;
  const initial = account.charAt(0).toUpperCase();

  return (
    <article className={styles.post}>
      <header className={styles.head}>
        <span className={styles.avatar}>{initial}</span>
        <span className={styles.account}>{account}</span>
        <SocialIcon name="more" className={styles.more} />
      </header>
      <div className={styles.media} style={mediaStyle}>
        <img className={styles.image} src={pages[current]} alt="" draggable={false} />
        {hasPages && <span className={styles.counter}>{counter}</span>}
        {hasPages && current > 0 && (
          <button
            type="button"
            className={styles.previous}
            aria-label={TEXTS.previous}
            onClick={() => setIndex(current - 1)}
          >
            <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
              <path d="m14 7-5 5 5 5" />
            </svg>
          </button>
        )}
        {hasPages && current < pages.length - 1 && (
          <button type="button" className={styles.next} aria-label={TEXTS.next} onClick={() => setIndex(current + 1)}>
            <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
              <path d="m10 7 5 5-5 5" />
            </svg>
          </button>
        )}
      </div>
      <div className={styles.actions}>
        <SocialIcon name="heart" />
        <SocialIcon name="comment" />
        <SocialIcon name="send" />
        {hasPages && (
          <span className={styles.dots} aria-hidden="true">
            {pages.map((_, dotIndex) => (
              <span key={dotIndex} className={styles.dot} data-active={dotIndex === current} />
            ))}
          </span>
        )}
        <SocialIcon name="save" className={styles.save} />
      </div>
      <p className={styles.likes}>{TEXTS.likes}</p>
      <p className={styles.caption}>
        <span className={styles.captionAccount}>{account}</span> {TEXTS.caption}
      </p>
      <p className={styles.time}>{TEXTS.time}</p>
    </article>
  );
};

export { FeedPreview };
