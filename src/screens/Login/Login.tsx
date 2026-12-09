import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { SoundWave } from '../../brand/SoundWave/SoundWave';
import { GoogleIcon } from '../../components/GoogleIcon/GoogleIcon';
import { Topbar } from '../../components/Topbar/Topbar';
import { ui } from '../../content/ui';
import { useAuth } from '../../hooks/useAuth';
import styles from './Login.module.scss';

const HERO_WAVE = { bars: 28, height: 120, barWidth: 8, gap: 10 };

const Login = () => {
  const { error, isConfigured, isSigningIn, signIn } = useAuth();

  return (
    <main className={styles.login} data-screen="login">
      <div className={styles.content}>
        <Topbar />

        <div className={styles.body}>
          <Eyebrow marked className={styles.eyebrow}>
            {ui.auth.eyebrow}
          </Eyebrow>
          <p className={styles.lead}>{ui.auth.lead}</p>
        </div>

        <div className={styles.actions}>
          {error && (
            <p className={styles.error} role="alert">
              {error}
            </p>
          )}
          <button type="button" className={styles.button} onClick={signIn} disabled={!isConfigured || isSigningIn}>
            <span className={styles.googleBadge} aria-hidden="true">
              <GoogleIcon className={styles.googleIcon} />
            </span>
            {isSigningIn ? ui.auth.signingIn : ui.auth.signIn}
          </button>
          <p className={styles.note}>{ui.auth.note}</p>
        </div>
      </div>

      <div className={styles.wave} aria-hidden="true">
        <SoundWave {...HERO_WAVE} />
      </div>
    </main>
  );
};

export { Login };
