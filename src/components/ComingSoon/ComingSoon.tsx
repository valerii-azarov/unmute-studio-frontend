import { ui } from '../../content/ui';
import styles from './ComingSoon.module.scss';

type SoonItem = keyof typeof ui.editorTabs.soonItems;

type ComingSoonProps = {
  items: SoonItem[];
};

const ComingSoon = ({ items }: ComingSoonProps) => {
  const texts = ui.editorTabs;

  return (
    <section className={styles.soon} aria-label={texts.soonTitle}>
      <h3 className={styles.title}>{texts.soonTitle}</h3>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item} className={styles.item}>
            <div className={styles.head}>
              <span className={styles.name}>{texts.soonItems[item].title}</span>
              <span className={styles.badge}>{texts.soon}</span>
            </div>
            <p className={styles.text}>{texts.soonItems[item].text}</p>
          </li>
        ))}
      </ul>
    </section>
  );
};

export { ComingSoon, type SoonItem };
