import { useEffect, useId, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ui } from '../../content/ui';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import type { PlanFeature, PlanId } from '../../subscription/planTypes';
import { ProMark } from '../ProMark/ProMark';
import styles from './UpgradeDialog.module.scss';

type UpgradeDialogProps = {
  feature: PlanFeature;
  plan: PlanId;
  canChoose: boolean;
  isChoosing: boolean;
  hasError: boolean;
  onUpgrade: () => void;
  onClose: () => void;
};

const UpgradeDialog = ({ feature, plan, canChoose, isChoosing, hasError, onUpgrade, onClose }: UpgradeDialogProps) => {
  const titleId = useId();
  const textId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const texts = ui.subscription.upgrade;
  const planName = ui.subscription.plans[plan].name;
  const upgradeLabel = isChoosing ? texts.choosing : `${texts.choose} ${planName}`;
  const closeLabel = canChoose ? texts.later : texts.ok;

  useEscapeKey(onClose);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  return createPortal(
    <div className={styles.backdrop} onClick={onClose}>
      <div
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={textId}
        onClick={(event) => event.stopPropagation()}
      >
        <div className={styles.head}>
          <h2 id={titleId} className={styles.title}>
            {texts.title} {planName}
          </h2>
          <ProMark plan={plan} />
        </div>
        <p id={textId} className={styles.text}>
          {texts.features[feature]}
        </p>
        {!canChoose && <p className={styles.note}>{texts.assigned}</p>}
        {hasError && (
          <p className={styles.error} role="alert">
            {ui.subscription.chooseError}
          </p>
        )}
        <div className={styles.buttons} data-single={!canChoose}>
          <button ref={closeRef} type="button" className={styles.close} onClick={onClose}>
            {closeLabel}
          </button>
          {canChoose && (
            <button type="button" className={styles.upgrade} disabled={isChoosing} onClick={onUpgrade}>
              {upgradeLabel}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export { UpgradeDialog };
