import { useId } from 'react';
import cutoutUrl from '../../assets/aiGuide/cutout.webp';
import photoUrl from '../../assets/aiGuide/photo.webp';
import { ui } from '../../content/ui';
import type { AiGuideStep } from '../../content/types';
import styles from './AiGuideIllustration.module.scss';

const WIDTH = 160;
const HEIGHT = 120;
const SPLIT_X = 120;
const KNOB_Y = 16;
const WORD_X = 80;
const WORD_Y = 46;
const RADIUS = 10;
const BLUR = 2.4;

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

  const renderImage = (href: string, filter?: string) => (
    <image href={href} width={WIDTH} height={HEIGHT} preserveAspectRatio="xMidYMid slice" filter={filter} />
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
        {renderImage(photoUrl)}
        {step === 'backdrop' && <g className={styles.blurIn}>{renderImage(photoUrl, `url(#${blurId})`)}</g>}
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
            <text className={styles.word} x={WORD_X} y={WORD_Y} textAnchor="middle">
              {ui.ai.guide.illustrationWord}
            </text>
          </g>
        )}
        {isSplit && (
          <g className={handleClass}>
            <line className={styles.handleLine} x1={SPLIT_X} y1="0" x2={SPLIT_X} y2={HEIGHT} />
            <circle className={styles.handleKnob} cx={SPLIT_X} cy={KNOB_Y} r="7" />
            <path
              className={styles.handleArrows}
              d={`M${SPLIT_X - 3} ${KNOB_Y - 3}l-3 3 3 3M${SPLIT_X + 3} ${KNOB_Y - 3}l3 3-3 3`}
            />
          </g>
        )}
        {renderImage(cutoutUrl)}
      </g>
      <rect className={styles.frame} x="0.5" y="0.5" width={WIDTH - 1} height={HEIGHT - 1} rx={RADIUS - 0.5} />
    </svg>
  );
};

export { AiGuideIllustration };
