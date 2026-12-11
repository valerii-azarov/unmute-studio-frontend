import { useState } from 'react';
import { createPortal } from 'react-dom';
import { subscriptionConfig } from '../../config/subscriptionConfig';
import { ui } from '../../content/ui';
import { PLAN_IDS } from '../../subscription/planTypes';
import { AiGuideIllustration } from '../AiGuideIllustration/AiGuideIllustration';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import styles from './AiGuideDialog.module.scss';

const TEXTS = ui.ai.guide;
const STEPS = TEXTS.steps;

type AiGuideDialogProps = {
  origin: HTMLElement | null;
  onClose: () => void;
};

const getLimits = () => {
  return PLAN_IDS.map((plan) => {
    const limit = subscriptionConfig.backgroundRemovalLimits[plan];
    return { plan, name: ui.subscription.plans[plan].name, value: limit === null ? TEXTS.unlimited : String(limit) };
  });
};

const formatNumber = (index: number) => String(index + 1).padStart(2, '0');

const AiGuideDialog = ({ origin, onClose }: AiGuideDialogProps) => {
  const [stepIndex, setStepIndex] = useState(0);
  const limits = getLimits();
  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;
  const counter = TEXTS.stepCounter
    .replace('{current}', formatNumber(stepIndex))
    .replace('{total}', formatNumber(STEPS.length - 1));
  const progress = STEPS.map((item, index) => ({
    id: item.id,
    label: TEXTS.stepLabel.replace('{number}', String(index + 1)),
    state: index === stepIndex ? 'active' : index < stepIndex ? 'done' : 'next',
    index,
  }));

  return createPortal(
    <Dialog title={TEXTS.title} eyebrow={TEXTS.eyebrow} origin={origin} onClose={onClose}>
      <div className={styles.body}>
        <div className={styles.progress}>
          {progress.map((item) => (
            <button
              key={item.id}
              type="button"
              className={styles.segment}
              data-state={item.state}
              aria-label={item.label}
              aria-current={item.state === 'active' ? 'step' : undefined}
              onClick={() => setStepIndex(item.index)}
            />
          ))}
        </div>
        <div key={step.id} className={styles.stage}>
          <div className={styles.picture}>
            <AiGuideIllustration step={step.id} />
          </div>
          <div className={styles.copy}>
            <span className={styles.number}>{counter}</span>
            <span className={styles.name}>{step.title}</span>
            <p className={styles.text}>{step.text}</p>
          </div>
        </div>
        <div className={styles.limits}>
          <span className={styles.limitsTitle}>{TEXTS.limitsTitle}</span>
          <ul className={styles.limitList}>
            {limits.map((limit) => (
              <li key={limit.plan} className={styles.limit}>
                <span className={styles.limitName}>{limit.name}</span>
                <span className={styles.limitValue}>{limit.value}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className={styles.privacy}>{TEXTS.privacy}</p>
        <div className={styles.buttons} data-single={isFirst}>
          {!isFirst && (
            <button type="button" className={styles.back} onClick={() => setStepIndex(stepIndex - 1)}>
              {TEXTS.back}
            </button>
          )}
          {isLast ? (
            <DialogCloseButton className={styles.next}>{TEXTS.done}</DialogCloseButton>
          ) : (
            <button type="button" className={styles.next} onClick={() => setStepIndex(stepIndex + 1)}>
              {TEXTS.next}
            </button>
          )}
        </div>
      </div>
    </Dialog>,
    document.body,
  );
};

export { AiGuideDialog };
