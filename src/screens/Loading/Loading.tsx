import { HudFrame } from '../../components/HudFrame/HudFrame';
import { splashConfig } from '../../config/splashConfig';
import { ui } from '../../content/ui';
import { classNameUtils } from '../../utils/classNameUtils';
import { loadingUtils } from './utils/loadingUtils';
import styles from './Loading.module.scss';

const RINGS = 3;
const EXIT_BASE_MS = 900;
const WAVE_BARS = loadingUtils.getWaveBars();
const LETTERS = [...ui.topbar.brand];

type LoadingProps = {
  text?: string;
  isOpening?: boolean;
  isOverlay?: boolean;
  isLeaving?: boolean;
};

const Loading = ({ text = ui.auth.loading, isOpening = false, isOverlay = false, isLeaving = false }: LoadingProps) => {
  const className = classNameUtils.join(
    styles.loading,
    isOpening && styles.opening,
    isOverlay && styles.overlay,
    isLeaving && styles.leaving,
  );
  const timing = {
    '--slowdown': splashConfig.animationSlowdown,
    '--exit-scale': splashConfig.exitMs / EXIT_BASE_MS,
    '--check-ms': `${splashConfig.checkMinMs}ms`,
    '--opening-ms': `${splashConfig.openingMs}ms`,
  };

  return (
    <main className={className} style={timing} aria-busy={!isLeaving} aria-hidden={isLeaving}>
      <HudFrame isDrawn />

      <div className={styles.meta} aria-hidden="true">
        <span>{ui.auth.bootIndex}</span>
        <span>{ui.instagram}</span>
      </div>

      <div className={styles.stage} aria-hidden="true">
        <div className={styles.emblem}>
          {Array.from({ length: RINGS }, (_, index) => (
            <span key={index} className={styles.ring} style={{ '--index': index }} />
          ))}
          <svg className={styles.mic} viewBox="0 0 22 28">
            <rect className={styles.micBody} x="6" y="1" width="10" height="17" rx="5" pathLength={1} />
            <path className={styles.micStand} d="M2 13a9 9 0 0 0 18 0M11 22v5M6 27h10" pathLength={1} />
          </svg>
          <span className={styles.mute} />
        </div>

        <div className={styles.wordmark}>
          {LETTERS.map((letter, index) => (
            <span key={index} className={styles.letter} style={{ '--index': index }}>
              {letter}
            </span>
          ))}
          <span className={styles.studio}>{ui.topbar.badge}</span>
        </div>

        <div className={styles.wave}>
          {WAVE_BARS.map((bar, index) => (
            <span
              key={index}
              className={styles.bar}
              style={{ '--height': bar.height, '--distance': bar.distance, '--duration': `${bar.duration}s` }}
            />
          ))}
        </div>
      </div>

      <div className={styles.footer}>
        <span className={styles.progress} aria-hidden="true">
          <span className={styles.progressBar} />
        </span>
        <div className={styles.status}>
          <p key={text} className={styles.text}>
            <span className={styles.dot} aria-hidden="true" />
            {text}
          </p>
          <span className={styles.percent} aria-hidden="true" />
        </div>
      </div>
    </main>
  );
};

export { Loading };
