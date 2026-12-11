import type { SoonTab } from '../../content/types';
import { proFeatures } from '../../content/proFeatures';
import { ui } from '../../content/ui';
import { ProMark } from '../ProMark/ProMark';
import styles from './ComingSoon.module.scss';

type ComingSoonProps = {
  tab: SoonTab;
};

const ComingSoon = ({ tab }: ComingSoonProps) => {
  const texts = ui.editorTabs;
  const { intro, items } = texts.soonTabs[tab];
  const tabPlan = proFeatures.getTabPlan(tab);

  return (
    <section className={styles.soon} aria-label={texts.soonTitle}>
      <div className={styles.lead}>
        <span className={styles.badges}>
          <span className={styles.status}>{texts.soon}</span>
          {tabPlan && <ProMark plan={tabPlan} className={styles.pro} />}
        </span>
        <p className={styles.intro}>{intro}</p>
      </div>
      <h3 className={styles.title}>{texts.soonTitle}</h3>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.title} className={styles.item}>
            <span className={styles.name}>{item.title}</span>
            <p className={styles.text}>{item.text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export { ComingSoon };
