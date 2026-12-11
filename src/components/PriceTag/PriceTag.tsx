import { ui } from '../../content/ui';
import styles from './PriceTag.module.scss';

type PriceTagProps = {
  price: string;
  regularPrice: string | null;
  size: 'large' | 'small';
  isAccent?: boolean;
};

const PriceTag = ({ price, regularPrice, size, isAccent = false }: PriceTagProps) => {
  const texts = ui.subscription;
  const regularLabel = regularPrice ? `${texts.regularPriceLabel} ${regularPrice} ${texts.currency}` : undefined;

  return (
    <div className={styles.price} data-size={size} data-accent={isAccent}>
      <span className={styles.amount}>
        {price}
        <span className={styles.currency}>{texts.currency}</span>
      </span>
      {regularPrice && (
        <s className={styles.regular} aria-label={regularLabel}>
          {regularPrice} {texts.currency}
        </s>
      )}
      <span className={styles.period}>{texts.period}</span>
    </div>
  );
};

export { PriceTag };
