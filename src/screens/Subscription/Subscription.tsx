import { HudFrame } from '../../components/HudFrame/HudFrame';
import { PageTopbar } from '../../components/PageTopbar/PageTopbar';
import { PlanCard } from '../../components/PlanCard/PlanCard';
import { ReactiveWave } from '../../components/ReactiveWave/ReactiveWave';
import { SectionHeader } from '../../components/SectionHeader/SectionHeader';
import { ui } from '../../content/ui';
import { useSubscription } from '../../hooks/useSubscription';
import { routeUtils } from '../../routes/utils/routeUtils';
import { subscriptionUtils } from '../../subscription/subscriptionUtils';
import styles from './Subscription.module.scss';

const HERO_WAVE = { barWidth: 3, gap: 7 };

const Subscription = () => {
  const subscription = useSubscription();
  const texts = ui.subscription;
  const planLabel = subscriptionUtils.getPlanLabel({
    isLoading: subscription.status === 'loading',
    isGifted: subscription.isGifted,
  });
  const proBadge = subscription.isGifted ? texts.giftBadge : texts.betaBadge;

  return (
    <div className={styles.subscription} data-screen="subscription">
      <PageTopbar backLabel={texts.back} onBack={routeUtils.goHome} />

      <main className={styles.main}>
        <section className={styles.hero}>
          <HudFrame />
          <div className={styles.meta}>
            <span className={styles.index}>{texts.index}</span>
            <span className={styles.status}>
              <span className={styles.statusDot} aria-hidden="true" />
              {texts.betaStatus}
            </span>
          </div>
          <div className={styles.heading}>
            <p className={styles.greeting}>{texts.greeting}</p>
            <h1 className={styles.title}>{texts.title}</h1>
            <p className={styles.lead}>{texts.lead}</p>
          </div>
          <p className={styles.current} data-gifted={subscription.isGifted}>
            {planLabel}
          </p>
          <ReactiveWave {...HERO_WAVE} className={styles.wave} />
        </section>

        <section className={styles.section}>
          <SectionHeader eyebrow={texts.plansEyebrow} hint={texts.plansHint} />
          <ul className={styles.plans}>
            <PlanCard plan={texts.plans.free} footer={texts.alwaysFree} />
            <PlanCard plan={texts.plans.pro} badge={proBadge} footer={texts.current} isFeatured />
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
