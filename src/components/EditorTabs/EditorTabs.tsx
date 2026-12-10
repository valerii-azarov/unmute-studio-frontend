import type { EditorTab } from '../../content/types';
import { ui } from '../../content/ui';
import styles from './EditorTabs.module.scss';

const TAB_ICONS: Record<EditorTab, string[]> = {
  design: ['M4 4h16v16H4z', 'M4 9h16', 'M10 9v11'],
  elements: ['M7 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', 'M14 4h6v6h-6z', 'M7 14l3.5 6h-7z', 'M14 14h6v6h-6z'],
  text: ['M5 6V4h14v2', 'M12 4v16', 'M9 20h6'],
  photos: ['M4 5h16v14H4z', 'm4 16 5-5 4 4 2-2 5 5', 'M15.5 8.5h.01'],
  layers: ['m12 3 9 5-9 5-9-5z', 'm3 13 9 5 9-5', 'm3 17.5 9 5 9-5'],
};

const TABS: EditorTab[] = ['design', 'elements', 'text', 'photos', 'layers'];

type EditorTabsProps = {
  activeTab: EditorTab | null;
  onSelect: (tab: EditorTab) => void;
};

const EditorTabs = ({ activeTab, onSelect }: EditorTabsProps) => {
  const texts = ui.editorTabs;

  return (
    <nav className={styles.tabs} aria-label={texts.label}>
      {TABS.map((tab) => (
        <button
          key={tab}
          type="button"
          className={styles.tab}
          aria-pressed={activeTab === tab}
          onClick={() => onSelect(tab)}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            {TAB_ICONS[tab].map((path) => (
              <path key={path} d={path} />
            ))}
          </svg>
          <span className={styles.label}>{texts.tabs[tab]}</span>
        </button>
      ))}
    </nav>
  );
};

export { EditorTabs };
