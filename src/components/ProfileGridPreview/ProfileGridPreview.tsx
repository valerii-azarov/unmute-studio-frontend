import { ui } from '../../content/ui';
import type { PreviewTheme } from '../../hooks/usePreviewAccount';
import { pluralUtils } from '../../utils/pluralUtils';
import { PreviewAvatar } from '../PreviewAvatar/PreviewAvatar';
import { SocialIcon } from '../SocialIcon/SocialIcon';
import styles from './ProfileGridPreview.module.scss';

const TEXTS = ui.freeMode.previewPanel;
const MIN_CELLS = 9;
const ROW_SIZE = 3;

type ProfileGridPreviewProps = {
  cover: string;
  isCarousel: boolean;
  posts: string[];
  position: number;
  account: string;
  avatar: string | null;
  theme: PreviewTheme;
};

type GridCell = { key: string; src: string | null; isCurrent: boolean };

const ProfileGridPreview = (props: ProfileGridPreviewProps) => {
  const { cover, isCarousel, posts, position, account, avatar, theme } = props;
  const others: GridCell[] = posts.map((src, index) => ({ key: `post-${index}`, src, isCurrent: false }));
  const current: GridCell = { key: 'current', src: cover, isCurrent: true };
  const filled = [...others.slice(0, position), current, ...others.slice(position)];
  const cellCount = Math.max(MIN_CELLS, Math.ceil(filled.length / ROW_SIZE) * ROW_SIZE);
  const placeholders: GridCell[] = Array.from({ length: cellCount - filled.length }, (_, index) => ({
    key: `empty-${index}`,
    src: null,
    isCurrent: false,
  }));
  const cells = [...filled, ...placeholders];
  const postCount = pluralUtils.formatCount(filled.length, TEXTS.postForms);

  return (
    <div className={styles.profile} data-theme={theme}>
      <header className={styles.head}>
        <PreviewAvatar account={account} avatar={avatar} className={styles.avatar} />
        <span className={styles.info}>
          <span className={styles.account}>{account}</span>
          <span className={styles.count}>{postCount}</span>
        </span>
      </header>
      <div className={styles.grid}>
        {cells.map((cell, index) => (
          <div
            key={cell.key}
            className={cell.src ? styles.cell : styles.placeholder}
            data-current={cell.isCurrent}
            data-tone={index % ROW_SIZE}
          >
            {cell.src && <img className={styles.image} src={cell.src} alt="" draggable={false} />}
            {cell.isCurrent && isCarousel && <SocialIcon name="carousel" className={styles.carousel} />}
          </div>
        ))}
      </div>
    </div>
  );
};

export { ProfileGridPreview };
