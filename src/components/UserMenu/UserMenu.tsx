import { useState } from 'react';
import { ui } from '../../content/ui';
import { useAuth } from '../../hooks/useAuth';
import { authUtils } from '../../utils/authUtils';
import styles from './UserMenu.module.scss';

const UserMenu = () => {
  const { user, signOut } = useAuth();
  const [hasBrokenPhoto, setHasBrokenPhoto] = useState(false);

  if (!user) return null;

  const firstName = authUtils.getFirstName(user.displayName, user.email);
  const initials = authUtils.getInitials(user.displayName, user.email);
  const showPhoto = Boolean(user.photoURL) && !hasBrokenPhoto;
  const userTitle = [firstName, user.email].filter(Boolean).join(' · ');

  return (
    <div className={styles.menu}>
      <div className={styles.user} title={userTitle}>
        {showPhoto ? (
          <img
            className={styles.avatar}
            src={user.photoURL ?? undefined}
            alt=""
            referrerPolicy="no-referrer"
            onError={() => setHasBrokenPhoto(true)}
          />
        ) : (
          <span className={styles.initials} aria-hidden="true">
            {initials}
          </span>
        )}
        <span className={styles.name}>{firstName}</span>
      </div>
      <button type="button" className={styles.signOut} onClick={signOut}>
        {ui.auth.signOut}
      </button>
    </div>
  );
};

export { UserMenu };
