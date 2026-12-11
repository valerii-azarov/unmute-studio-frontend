import { useId } from 'react';
import { ui } from '../../content/ui';
import type { AiGuideStep } from '../../content/types';
import styles from './AiGuideIllustration.module.scss';

const WIDTH = 160;
const HEIGHT = 120;
const SPLIT_X = 80;
const RADIUS = 10;
const BLUR = 2.6;
const HILLS = 'M0 78c22-14 40-18 62-10s38 4 56-8 30-8 42-2v62H0z';
const GROUND = 'M0 96c40-6 100-6 160 0v24H0z';
const HAIR = 'M63 57a17 17 0 0 1 34 0c-4-7-10-10-17-10s-13 3-17 10z';
const BODY = 'M48 120c2-24 15-38 32-38s30 14 32 38z';
const COLLAR = 'M72 84c2 5 5 7 8 7s6-2 8-7';

type AiGuideIllustrationProps = {
  step: AiGuideStep;
};

const AiGuideIllustration = ({ step }: AiGuideIllustrationProps) => {
  const id = useId();
  const patternId = `${id}-checker`;
  const clipId = `${id}-clip`;
  const blurId = `${id}-blur`;
  const isSplit = step !== 'front';
  const handleClass = step === 'backdrop' ? styles.handleLate : styles.handle;

  const renderScene = (filter?: string) => (
    <g filter={filter}>
      <rect className={styles.sky} width={WIDTH} height={HEIGHT} />
      <circle className={styles.sun} cx="122" cy="30" r="12" />
      <path className={styles.hills} d={HILLS} />
      <path className={styles.ground} d={GROUND} />
      <rect className={styles.trunk} x="24" y="68" width="4" height="18" />
      <circle className={styles.tree} cx="26" cy="62" r="12" />
    </g>
  );

  return (
    <svg className={styles.illustration} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <defs>
        <pattern id={patternId} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect className={styles.transparent} width="12" height="12" />
          <rect className={styles.checker} width="6" height="6" />
          <rect className={styles.checker} x="6" y="6" width="6" height="6" />
        </pattern>
        <clipPath id={clipId}>
          <rect width={WIDTH} height={HEIGHT} rx={RADIUS} />
        </clipPath>
        <filter id={blurId} x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur stdDeviation={BLUR} />
        </filter>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        {renderScene()}
        {step === 'backdrop' && <g className={styles.blurIn}>{renderScene(`url(#${blurId})`)}</g>}
        {step === 'remove' && (
          <g className={styles.sweep}>
            <rect x={SPLIT_X} width={WIDTH - SPLIT_X} height={HEIGHT} fill={`url(#${patternId})`} />
          </g>
        )}
        {step === 'backdrop' && (
          <g className={styles.sweepLate}>
            <rect className={styles.lime} x={SPLIT_X} width={WIDTH - SPLIT_X} height={HEIGHT} />
          </g>
        )}
        {step === 'front' && (
          <g className={styles.rise}>
            <text className={styles.word} x={SPLIT_X} y="84" textAnchor="middle">
              {ui.ai.guide.illustrationWord}
            </text>
          </g>
        )}
        {isSplit && (
          <g className={handleClass}>
            <line className={styles.handleLine} x1={SPLIT_X} y1="0" x2={SPLIT_X} y2={HEIGHT} />
            <circle className={styles.handleKnob} cx={SPLIT_X} cy="18" r="7" />
            <path className={styles.handleArrows} d="M77 15l-3 3 3 3M83 15l3 3-3 3" />
          </g>
        )}
        <path className={styles.body} d={BODY} />
        <path className={styles.collar} d={COLLAR} />
        <circle className={styles.head} cx={SPLIT_X} cy="56" r="16" />
        <path className={styles.hair} d={HAIR} />
      </g>
      <rect className={styles.frame} x="0.5" y="0.5" width={WIDTH - 1} height={HEIGHT - 1} rx={RADIUS - 0.5} />
    </svg>
  );
};

export { AiGuideIllustration };
