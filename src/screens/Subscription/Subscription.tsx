import { HudFrame } from '../../components/HudFrame/HudFrame';
import { PageTopbar } from '../../components/PageTopbar/PageTopbar';
import { PlanCard } from '../../components/PlanCard/PlanCard';
import { ReactiveWave } from '../../components/ReactiveWave/ReactiveWave';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { ui } from '../../content/ui';
import { usePlanChoice } from '../../hooks/usePlanChoice';
import { useRemovalUsage } from '../../hooks/useRemovalUsage';
import { useSubscription } from '../../hooks/useSubscription';
import { routeUtils } from '../../routes/utils/routeUtils';
import { PLAN_IDS, type PlanId } from '../../subscription/planTypes';
import styles from './Subscription.module.scss';

const HERO_WAVE = { barWidth: 3, gap: 7 };

const getActionLabel = (plan: PlanId, pendingPlan: PlanId | null) => {
  return plan === pendingPlan
    ? ui.subscription.choosing
    : `${ui.subscription.choose} ${ui.subscription.plans[plan].name}`;
};

const Subscription = () => {
  const subscription = useSubscription();
  const usage = useRemovalUsage();
  const choice = usePlanChoice(subscription);
  const texts = ui.subscription;
  const { planLabel } = subscription;
  const currentBadge = subscription.badge ?? undefined;
  const planTitle = `${texts.brand} ${texts.plans[subscription.plan].name}`;
  const lead = subscription.isBeta ? texts.lead : texts.leadAfterBeta;
  const plansHint = subscription.canChoose || subscription.status === 'loading' ? texts.plansHint : texts.assignedHint;
  const planCards = PLAN_IDS.map((plan) => ({
    plan,
    isCurrent: plan === subscription.plan,
    action:
      plan === subscription.plan || !subscription.canChoose
        ? undefined
        : {
            label: getActionLabel(plan, choice.pendingPlan),
            isDisabled: choice.pendingPlan !== null,
            onClick: () => void choice.choose(plan),
          },
  }));
  const usageLabel = usage.removals === null ? null : `${texts.usage} ${usage.removals}`;

  return (
    <div className={styles.subscription} data-screen="subscription">
      <PageTopbar backLabel={texts.back} onBack={routeUtils.goHome} />

      <main className={styles.main}>
        <section className={styles.hero}>
          <HudFrame />
          <div className={styles.meta}>
            <span className={styles.index}>{texts.index}</span>
            {subscription.isBeta && (
              <span className={styles.status}>
                <span className={styles.statusDot} aria-hidden="true" />
                {texts.betaStatus}
              </span>
            )}
          </div>
          <div className={styles.heading}>
            <p className={styles.greeting}>{texts.greeting}</p>
            <h1 className={styles.title}>{planTitle}</h1>
            <p className={styles.lead}>{lead}</p>
          </div>
          <p className={styles.current} data-gifted={subscription.isGifted}>
            {planLabel}
          </p>
          {usageLabel && <p className={styles.usage}>{usageLabel}</p>}
          <ReactiveWave {...HERO_WAVE} className={styles.wave} />
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.plansEyebrow} hint={plansHint} />
          {choice.hasError && (
            <p className={styles.error} role="alert">
              {texts.chooseError}
            </p>
          )}
          <ul className={styles.plans}>
            {planCards.map(({ plan, isCurrent, action }) => (
              <PlanCard
                key={plan}
                plan={texts.plans[plan]}
                badge={isCurrent ? currentBadge : undefined}
                footer={isCurrent ? texts.current : null}
                action={action}
                isFeatured={isCurrent}
              />
            ))}
          </ul>
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.faqEyebrow} hint={texts.paymentHint} />
          <ul className={styles.faq}>
            {texts.faq.map((item) => (
              <li key={item.question} className={styles.faqItem}>
                <p className={styles.question}>{item.question}</p>
                <p className={styles.answer}>{item.answer}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
    </div>
  );
};

export { Subscription };
