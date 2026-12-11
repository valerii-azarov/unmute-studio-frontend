import { createPortal } from 'react-dom';
import { subscriptionConfig } from '../../config/subscriptionConfig';
import { ui } from '../../content/ui';
import { PLAN_IDS } from '../../subscription/planTypes';
import { AiGuideIllustration } from '../AiGuideIllustration/AiGuideIllustration';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import styles from './AiGuideDialog.module.scss';

const TEXTS = ui.ai.guide;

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

const AiGuideDialog = ({ origin, onClose }: AiGuideDialogProps) => {
  const limits = getLimits();

  return createPortal(
    <Dialog title={TEXTS.title} origin={origin} onClose={onClose}>
      <div className={styles.body}>
        <span className={styles.eyebrow}>{TEXTS.eyebrow}</span>
        <ol className={styles.steps}>
          {TEXTS.steps.map((step, index) => (
            <li key={step.id} className={styles.step}>
              <div className={styles.picture}>
                <AiGuideIllustration step={step.id} />
              </div>
              <div className={styles.copy}>
                <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                <span className={styles.name}>{step.title}</span>
                <p className={styles.text}>{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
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
        <DialogCloseButton className={styles.done}>{TEXTS.done}</DialogCloseButton>
      </div>
    </Dialog>,
    document.body,
  );
};

export { AiGuideDialog };
