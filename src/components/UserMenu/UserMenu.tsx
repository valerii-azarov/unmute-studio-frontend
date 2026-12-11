import { useRef, useState } from 'react';
import { ui } from '../../content/ui';
import { Avatar } from '../Avatar/Avatar';
import { HoldButton } from '../HoldButton/HoldButton';
import { useAuth } from '../../hooks/useAuth';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { routeUtils } from '../../routes/utils/routeUtils';
import { authUtils } from '../../utils/authUtils';
import styles from './UserMenu.module.scss';

const UserMenu = () => {
  const { user, signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMenu = () => setIsOpen(false);

  const handleOpenProfile = () => {
    closeMenu();
    routeUtils.openFromHome({ name: 'profile', params: {} });
  };

  const handleOpenSubscription = () => {
    closeMenu();
    routeUtils.openFromHome({ name: 'subscription', params: {} });
  };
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
          <button type="button" className={styles.profileLink} onClick={handleOpenProfile}>
            {ui.auth.profile}
            <span className={styles.profileArrow} aria-hidden="true" />
          </button>
          <button type="button" className={styles.profileLink} onClick={handleOpenSubscription}>
            <span className={styles.linkLabel}>
              {ui.auth.subscription}
              <span className={styles.linkBadge}>{ui.auth.subscriptionBadge}</span>
            </span>
            <span className={styles.profileArrow} aria-hidden="true" />
          </button>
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
