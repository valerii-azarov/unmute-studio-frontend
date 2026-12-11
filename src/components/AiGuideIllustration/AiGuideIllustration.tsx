import { useId } from 'react';
import { ui } from '../../content/ui';
import type { AiGuideStep } from '../../content/types';
import styles from './AiGuideIllustration.module.scss';

const HEAD = { cx: 60, cy: 40, r: 13 };
const SHOULDERS = 'M33 90c2-19 13-30 27-30s25 11 27 30z';

type AiGuideIllustrationProps = {
  step: AiGuideStep;
};

const AiGuideIllustration = ({ step }: AiGuideIllustrationProps) => {
  const patternId = useId();
  const clipId = useId();
  const backgroundClass = {
    remove: styles.transparent,
    backdrop: styles.lime,
    front: styles.photo,
  }[step];
  const backgroundFill = step === 'remove' ? `url(#${patternId})` : undefined;
  const personClass = step === 'backdrop' ? styles.personOnLime : styles.person;

  return (
    <svg className={styles.illustration} viewBox="0 0 120 90" aria-hidden="true">
      <defs>
        <pattern id={patternId} width="10" height="10" patternUnits="userSpaceOnUse">
          <rect className={styles.checker} width="5" height="5" />
          <rect className={styles.checker} x="5" y="5" width="5" height="5" />
        </pattern>
        <clipPath id={clipId}>
          <rect width="120" height="90" rx="10" />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect className={backgroundClass} width="120" height="90" fill={backgroundFill} />
        {step === 'front' && (
          <text className={styles.word} x="60" y="66" textAnchor="middle">
            {ui.ai.guide.illustrationWord}
          </text>
        )}
        <circle className={personClass} {...HEAD} />
        <path className={personClass} d={SHOULDERS} />
      </g>
      <rect className={styles.frame} x="0.5" y="0.5" width="119" height="89" rx="9.5" />
    </svg>
  );
};

export { AiGuideIllustration };
