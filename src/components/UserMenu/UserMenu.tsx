import { useRef, useState } from 'react';
import { ui } from '../../content/ui';
import { HoldButton } from '../HoldButton/HoldButton';
import { useAuth } from '../../hooks/useAuth';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { authUtils } from '../../utils/authUtils';
import styles from './UserMenu.module.scss';

type AvatarProps = {
  photoUrl: string | null;
  initials: string;
  className: string;
};

const Avatar = ({ photoUrl, initials, className }: AvatarProps) => {
  const [hasBrokenPhoto, setHasBrokenPhoto] = useState(false);

  if (photoUrl && !hasBrokenPhoto) {
    return (
      <img
        className={className}
        src={photoUrl}
        alt=""
        referrerPolicy="no-referrer"
        onError={() => setHasBrokenPhoto(true)}
      />
    );
  }

  return (
    <span className={className} data-initials="true" aria-hidden="true">
      {initials}
    </span>
  );
};

const UserMenu = () => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = () => setIsOpen(false);
  useClickOutside(menuRef, closeMenu, isOpen);
  useEscapeKey(closeMenu, isOpen);

  if (!user) return null;

  const firstName = authUtils.getFirstName(user.displayName, user.email);
  const initials = authUtils.getInitials(user.displayName, user.email);
  const fullName = user.displayName ?? firstName;

  return (
    <div ref={menuRef} className={styles.menu}>
      <button
        type="button"
        className={styles.trigger}
        aria-label={ui.auth.accountMenu}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((current) => !current)}
      >
        <Avatar photoUrl={user.photoURL} initials={initials} className={styles.avatar} />
        <span className={styles.name}>{firstName}</span>
        <span className={styles.chevron} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className={styles.panel} role="dialog" aria-label={ui.auth.account}>
          <span className={styles.label}>{ui.auth.account}</span>
          <div className={styles.identity}>
            <Avatar photoUrl={user.photoURL} initials={initials} className={styles.avatarLarge} />
            <div className={styles.identityText}>
              <span className={styles.fullName}>{fullName}</span>
              {user.email && <span className={styles.email}>{user.email}</span>}
            </div>
          </div>
          <p className={styles.note}>{ui.auth.accountNote}</p>
          <HoldButton
            label={ui.auth.holdToSignOut}
            holdingLabel={ui.auth.holdingSignOut}
            hintLabel={ui.auth.holdLonger}
            doneLabel={ui.auth.signedOutMuted}
            ariaLabel={ui.auth.holdSignOutLabel}
            onComplete={signOut}
          />
        </div>
      )}
    </div>
  );
};

export { UserMenu };
