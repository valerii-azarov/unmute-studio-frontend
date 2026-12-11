import { ui } from '../../content/ui';
import styles from './SignOutButton.module.scss';

type SignOutButtonProps = {
  onSignOut: () => void;
};

const SignOutButton = ({ onSignOut }: SignOutButtonProps) => {
  return (
    <button type="button" className={styles.button} onClick={onSignOut}>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <path d="M10 4H5v16h5" />
        <path d="m15 8 4 4-4 4" />
        <path d="M19 12H9.5" />
      </svg>
      <span className={styles.label}>{ui.profile.signOut}</span>
    </button>
  );
};

export { SignOutButton };
