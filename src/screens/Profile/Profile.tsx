import { Avatar } from '../../components/Avatar/Avatar';
import { HudFrame } from '../../components/HudFrame/HudFrame';
import { PageTopbar } from '../../components/PageTopbar/PageTopbar';
import { ReactiveWave } from '../../components/ReactiveWave/ReactiveWave';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { SignOutButton } from '../../components/SignOutButton/SignOutButton';
import { ui } from '../../content/ui';
import { useAuth } from '../../hooks/useAuth';
import { useDesigns } from '../../hooks/useDesigns';
import { useSubscription } from '../../hooks/useSubscription';
import { useUserTemplates } from '../../hooks/useUserTemplates';
import { routeUtils } from '../../routes/utils/routeUtils';
import { subscriptionUtils } from '../../subscription/subscriptionUtils';
import { authUtils } from '../../utils/authUtils';
import { profileUtils } from './utils/profileUtils';
import styles from './Profile.module.scss';

const HERO_WAVE = { barWidth: 3, gap: 7 };

const Profile = () => {
  const { user, signOut } = useAuth();
  const { designs, status } = useDesigns();
  const { templates } = useUserTemplates();
  const subscription = useSubscription();
  const texts = ui.profile;

  if (!user) return null;

  const firstName = authUtils.getFirstName(user.displayName, user.email);
  const initials = authUtils.getInitials(user.displayName, user.email);
  const fullName = user.displayName ?? firstName;
  const sinceLabel = profileUtils.getSinceLabel(user.metadata.creationTime);
  const isLoading = status === 'loading';
  const stats = profileUtils.getStats(designs, templates.length);
  const planLabel = subscriptionUtils.getPlanLabel({
    isLoading: subscription.status === 'loading',
    plan: subscription.plan,
    isGifted: subscription.isGifted,
  });
  const planBadge = subscriptionUtils.getBadge(subscription.isGifted);

  const handleOpenSubscription = () => routeUtils.openFromHome({ name: 'subscription', params: {} });

  return (
    <div className={styles.profile} data-screen="profile">
      <PageTopbar backLabel={texts.back} onBack={routeUtils.goHome} />

      <main className={styles.main}>
        <section className={styles.hero}>
          <HudFrame />
          <div className={styles.meta}>
            <span className={styles.index}>{texts.index}</span>
            {sinceLabel && <span className={styles.since}>{sinceLabel}</span>}
          </div>
          <div className={styles.identity}>
            <div className={styles.portrait}>
              <span className={styles.disk} aria-hidden="true" />
              <Avatar photoUrl={user.photoURL} initials={initials} className={styles.avatar} />
            </div>
            <div className={styles.heading}>
              <p className={styles.greeting}>
                {texts.greeting}, {firstName}
              </p>
              <h1 className={styles.name}>{fullName}</h1>
              {user.email && <p className={styles.email}>{user.email}</p>}
            </div>
          </div>
          <ReactiveWave {...HERO_WAVE} className={styles.wave} />
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.statsEyebrow} hint={texts.statsHint} />
          <ul className={styles.stats}>
            {stats.map((stat) => (
              <li key={stat.key} className={styles.stat} data-stat={stat.key}>
                <span className={styles.statValue}>{isLoading ? texts.emptyValue : stat.value}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.subscriptionEyebrow} hint={texts.subscriptionHint} />
          <button type="button" className={styles.plan} onClick={handleOpenSubscription}>
            <span className={styles.planHead}>
              <span className={styles.planName}>{ui.subscription.title}</span>
              <span className={styles.planBadge}>{planBadge}</span>
            </span>
            <span className={styles.planLabel}>{planLabel}</span>
            <span className={styles.planOpen}>
              {texts.subscriptionOpen}
              <span className={styles.planArrow} aria-hidden="true" />
            </span>
          </button>
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.accountEyebrow} hint={texts.accountProvider} />
          <div className={styles.account}>
            <div className={styles.accountIdentity}>
              <span className={styles.accountName}>{fullName}</span>
              {user.email && <span className={styles.accountEmail}>{user.email}</span>}
            </div>
            <p className={styles.accountNote}>{texts.accountNote}</p>
          </div>
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.soonEyebrow} hint={texts.soonHint} />
          <ul className={styles.soonList}>
            {texts.soonItems.map((item) => (
              <li key={item.title} className={styles.soonItem}>
                <div className={styles.soonHead}>
                  <span className={styles.soonTitle}>{item.title}</span>
                  <span className={styles.soonBadge}>{texts.soon}</span>
                </div>
                <p className={styles.soonText}>{item.text}</p>
              </li>
            ))}
          </ul>
        </section>

        <footer className={styles.footer}>
          <p className={styles.footerNote}>{texts.signOutNote}</p>
          <div className={styles.signOut}>
            <SignOutButton onSignOut={signOut} />
          </div>
        </footer>
      </main>
    </div>
  );
};

export { Profile };
