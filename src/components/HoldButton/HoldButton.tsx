import { MicIcon } from '../../brand/MicIcon/MicIcon';
import { useHoldAction } from '../../hooks/useHoldAction';
import { holdButtonUtils } from './utils/holdButtonUtils';
import styles from './HoldButton.module.scss';

const HOLD_MS = 1200;
const AFTER_DONE_MS = 450;
const RING_RADIUS = 17;
const RING_SIZE = 40;

type HoldButtonProps = {
  label: string;
  holdingLabel: string;
  hintLabel: string;
  doneLabel: string;
  ariaLabel: string;
  onComplete: () => void;
};

const HoldButton = ({ label, holdingLabel, hintLabel, doneLabel, ariaLabel, onComplete }: HoldButtonProps) => {
  const { isHolding, isDone, isHinting, handlers } = useHoldAction({
    holdMs: HOLD_MS,
    afterDoneMs: AFTER_DONE_MS,
    onComplete,
  });
  const state = holdButtonUtils.getState({ isHolding, isDone, isHinting });
  const text = { idle: label, holding: holdingLabel, hint: hintLabel, done: doneLabel }[state];

  return (
    <button
      type="button"
      className={styles.button}
      data-state={state}
      style={{ '--hold-ms': `${HOLD_MS}ms` }}
      aria-label={ariaLabel}
      {...handlers}
    >
      <span className={styles.fill} aria-hidden="true" />
      <span className={styles.badge} aria-hidden="true">
        <svg className={styles.ring} viewBox={`0 0 ${RING_SIZE} ${RING_SIZE}`}>
          <circle className={styles.track} cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS} />
          <circle className={styles.progress} cx={RING_SIZE / 2} cy={RING_SIZE / 2} r={RING_RADIUS} pathLength={1} />
        </svg>
        <MicIcon size={16} strokeWidth={2} className={styles.mic} />
        <span className={styles.mute} />
      </span>
      <span key={state} className={styles.text} aria-live="polite">
        {text}
      </span>
    </button>
  );
};

export { HoldButton };
