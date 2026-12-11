import { PriceTag } from '../PriceTag/PriceTag';
import styles from './PlanCard.module.scss';

type Plan = {
  name: string;
  price: string;
  regularPrice: string | null;
  text: string;
  features: readonly string[];
};

type PlanCardProps = {
  plan: Plan;
  footer: string;
  badge?: string;
  isFeatured?: boolean;
};

const PlanCard = ({ plan, footer, badge, isFeatured = false }: PlanCardProps) => {
  return (
    <li className={styles.card} data-featured={isFeatured}>
      <div className={styles.head}>
        <span className={styles.name}>{plan.name}</span>
        {badge && <span className={styles.badge}>{badge}</span>}
      </div>
      <PriceTag price={plan.price} regularPrice={plan.regularPrice} size="large" isAccent={isFeatured} />
      <p className={styles.text}>{plan.text}</p>
      <ul className={styles.features}>
        {plan.features.map((feature) => (
          <li key={feature} className={styles.feature}>
            <span className={styles.check} aria-hidden="true" />
            {feature}
          </li>
        ))}
      </ul>
      <p className={styles.footer}>{footer}</p>
    </li>
  );
};

export { PlanCard };
