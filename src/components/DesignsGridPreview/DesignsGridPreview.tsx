import { useState } from 'react';
import { ui } from '../../content/ui';
import type { PreviewTheme } from '../../hooks/usePreviewAccount';
import { useProfilePosts } from '../../hooks/useProfilePosts';
import { ProfileGridPreview } from '../ProfileGridPreview/ProfileGridPreview';
import styles from './DesignsGridPreview.module.scss';

const TEXTS = ui.freeMode.previewPanel;

type DesignsGridPreviewProps = {
  designId: string;
  cover: string;
  isCarousel: boolean;
  account: string;
  avatar: string | null;
  theme: PreviewTheme;
};

const DesignsGridPreview = ({ designId, ...grid }: DesignsGridPreviewProps) => {
  const posts = useProfilePosts(designId);
  const [position, setPosition] = useState(0);
  const current = Math.min(position, posts.length);
  const shownPosition = String(current + 1);

  return (
    <>
      {posts.length > 0 && (
        <div className={styles.field}>
          <span className={styles.label}>{TEXTS.position}</span>
          <div className={styles.stepper}>
            <button
              type="button"
              className={styles.button}
              disabled={current === 0}
              onClick={() => setPosition(current - 1)}
            >
              {TEXTS.earlier}
            </button>
            <span className={styles.value}>{shownPosition}</span>
            <button
              type="button"
              className={styles.button}
              disabled={current >= posts.length}
              onClick={() => setPosition(current + 1)}
            >
              {TEXTS.later}
            </button>
          </div>
        </div>
      )}
      <ProfileGridPreview {...grid} posts={posts} position={current} />
    </>
  );
};

export { DesignsGridPreview };
