import { classNameUtils } from '../../utils/classNameUtils';
import styles from './PreviewAvatar.module.scss';

type PreviewAvatarProps = {
  account: string;
  avatar: string | null;
  className?: string;
};

const PreviewAvatar = ({ account, avatar, className }: PreviewAvatarProps) => {
  const initial = account.charAt(0).toUpperCase();

  return (
    <span className={classNameUtils.join(styles.avatar, className)}>
      {avatar ? <img className={styles.image} src={avatar} alt="" draggable={false} /> : initial}
    </span>
  );
};

export { PreviewAvatar };
