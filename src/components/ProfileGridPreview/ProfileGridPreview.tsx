import { SocialIcon } from '../SocialIcon/SocialIcon';
import styles from './ProfileGridPreview.module.scss';

const PLACEHOLDER_COUNT = 8;
const PLACEHOLDERS = Array.from({ length: PLACEHOLDER_COUNT }, (_, index) => index);

type ProfileGridPreviewProps = {
  cover: string;
  isCarousel: boolean;
};

const ProfileGridPreview = ({ cover, isCarousel }: ProfileGridPreviewProps) => {
  return (
    <div className={styles.grid}>
      <div className={styles.cell}>
        <img className={styles.image} src={cover} alt="" draggable={false} />
        {isCarousel && <SocialIcon name="carousel" className={styles.carousel} />}
      </div>
      {PLACEHOLDERS.map((index) => (
        <div key={index} className={styles.placeholder} data-tone={index % 3} />
      ))}
    </div>
  );
};

export { ProfileGridPreview };
