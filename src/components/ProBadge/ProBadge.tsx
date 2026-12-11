import { useRef, useState } from 'react';
import { ui } from '../../content/ui';
import { useClickOutside } from '../../hooks/useClickOutside';
import { useEscapeKey } from '../../hooks/useEscapeKey';
import { useSubscription } from '../../hooks/useSubscription';
import { subscriptionUtils } from '../../subscription/subscriptionUtils';
import { PriceTag } from '../PriceTag/PriceTag';
import styles from './ProBadge.module.scss';

type ProBadgeProps = {
  onOpenPlans: () => void;
};

const ProBadge = ({ onOpenPlans }: ProBadgeProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const subscription = useSubscription();
  const texts = ui.subscription;
  const plan = texts.plans.pro;
  const planLabel = subscriptionUtils.getPlanLabel({
    isLoading: subscription.status === 'loading',
    plan: subscription.plan,
    isGifted: subscription.isGifted,
  });
  const badge = subscriptionUtils.getBadge(subscription.isGifted);

  const close = () => setIsOpen(false);

  const handleOpenPlans = () => {
    close();
    onOpenPlans();
  };

  useClickOutside(containerRef, close, isOpen);
  useEscapeKey(close, isOpen);

  return (
    <div ref={containerRef} className={styles.container}>
      <button
        type="button"
        className={styles.trigger}
        aria-label={texts.editorBadgeLabel}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        data-gifted={subscription.isGifted}
        onClick={() => setIsOpen((current) => !current)}
      >
        <svg className={styles.spark} viewBox="0 0 16 16" aria-hidden="true">
          <path d="M8 1.5 9.6 6.4 14.5 8 9.6 9.6 8 14.5 6.4 9.6 1.5 8 6.4 6.4Z" />
        </svg>
        <span className={styles.label}>{texts.editorBadge}</span>
      </button>

      {isOpen && (
        <div className={styles.panel} role="dialog" aria-label={texts.title}>
          <div className={styles.head}>
            <span className={styles.name}>{texts.title}</span>
            <span className={styles.badge}>{badge}</span>
          </div>
          <PriceTag price={plan.price} regularPrice={plan.regularPrice} size="small" isAccent />
          <p className={styles.plan}>{planLabel}</p>
          <ul className={styles.features}>
            {plan.features.map((feature) => (
              <li key={feature} className={styles.feature}>
                <span className={styles.check} aria-hidden="true" />
                {feature}
              </li>
            ))}
          </ul>
          <button type="button" className={styles.more} onClick={handleOpenPlans}>
            {texts.allPlans}
            <span className={styles.arrow} aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
};

export { ProBadge };
