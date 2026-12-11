import { ui } from '../../content/ui';
import { useRemovalUsage } from '../../hooks/useRemovalUsage';
import styles from './AiUsageMeter.module.scss';

const TEXTS = ui.ai.panel;
const PERCENT = 100;

const AiUsageMeter = () => {
  const { limit, remaining } = useRemovalUsage();
  const isUnlimited = limit === null;
  if (!isUnlimited && remaining === null) return null;

  const value = isUnlimited
    ? TEXTS.usageUnlimited
    : TEXTS.usageValue.replace('{remaining}', String(remaining)).replace('{limit}', String(limit));
  const share = isUnlimited || !limit ? PERCENT : ((remaining ?? 0) / limit) * PERCENT;
  const fillStyle = { width: `${share}%` };

  return (
    <div className={styles.meter} data-empty={remaining === 0}>
      <div className={styles.row}>
        <span className={styles.title}>{TEXTS.usageTitle}</span>
        <span className={styles.value}>{value}</span>
      </div>
      <span className={styles.track} aria-hidden="true">
        <span className={styles.fill} style={fillStyle} />
      </span>
      {!isUnlimited && <span className={styles.period}>{TEXTS.usagePeriod}</span>}
    </div>
  );
};

export { AiUsageMeter };
