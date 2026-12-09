import { useState } from 'react';
import { Eyebrow } from '../../brand/Eyebrow/Eyebrow';
import { GoogleIcon } from '../../components/GoogleIcon/GoogleIcon';
import { MuteWord } from '../../components/MuteWord/MuteWord';
import { ReactiveWave } from '../../components/ReactiveWave/ReactiveWave';
import { Topbar } from '../../components/Topbar/Topbar';
import { TEMPLATES } from '../../content/templates';
import { ui } from '../../content/ui';
import { useAuth } from '../../hooks/useAuth';
import styles from './Login.module.scss';

const WAVE = { barWidth: 4, gap: 8 };
const CORNERS = ['topLeft', 'topRight', 'bottomLeft', 'bottomRight'] as const;

const Login = () => {
  const { error, isConfigured, isSigningIn, signIn } = useAuth();
  const [isButtonActive, setIsButtonActive] = useState(false);
  const isUnmuted = isButtonActive || isSigningIn;
  const voiceStatus = isUnmuted ? ui.auth.voiceOn : ui.auth.voiceOff;
  const templates = TEMPLATES.map((template, index) => ({
    id: template.id,
    number: String(index + 1).padStart(2, '0'),
    name: template.name,
  }));

  const handleActivate = () => setIsButtonActive(true);

  const handleDeactivate = () => setIsButtonActive(false);

  return (
    <main className={styles.login} data-screen="login">
      {CORNERS.map((corner) => (
        <span key={corner} className={styles[corner]} aria-hidden="true" />
      ))}

      <header className={styles.header}>
        <Topbar />
      </header>

      <section className={styles.hero}>
        <div className={styles.meta}>
          <Eyebrow className={styles.index}>{ui.auth.index}</Eyebrow>
          <span className={isUnmuted ? styles.statusOn : styles.status}>
            <span className={styles.statusDot} aria-hidden="true" />
            {voiceStatus}
          </span>
        </div>
        <MuteWord
          prefix={ui.auth.heroPrefix}
          muted={ui.auth.heroMuted}
          label={ui.auth.heroLabel}
          isUnmuted={isUnmuted}
          className={styles.word}
        />
        <ul className={styles.templates}>
          {templates.map((template) => (
            <li key={template.id} className={styles.template}>
              <span className={styles.templateNumber}>{template.number}</span>
              {template.name}
            </li>
          ))}
        </ul>
      </section>

      <ReactiveWave {...WAVE} className={styles.wave} />

      <footer className={styles.footer}>
        <div className={styles.about}>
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
          <button
            type="button"
            className={styles.button}
            onClick={signIn}
            onPointerEnter={handleActivate}
            onPointerLeave={handleDeactivate}
            onFocus={handleActivate}
            onBlur={handleDeactivate}
            disabled={!isConfigured || isSigningIn}
          >
            <span className={styles.googleBadge} aria-hidden="true">
              <GoogleIcon className={styles.googleIcon} />
            </span>
            <span className={styles.buttonLabel}>{isSigningIn ? ui.auth.signingIn : ui.auth.signIn}</span>
          </button>
          <p className={styles.note}>{ui.auth.note}</p>
        </div>
      </footer>
    </main>
  );
};

export { Login };
