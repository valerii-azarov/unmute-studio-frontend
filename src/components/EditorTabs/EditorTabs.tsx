import type { EditorTab } from '../../content/types';
import { proFeatures } from '../../content/proFeatures';
import { ui } from '../../content/ui';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ProMark } from '../ProMark/ProMark';
import styles from './EditorTabs.module.scss';

const TAB_ICONS: Record<EditorTab, string[]> = {
  design: ['M4 4h16v16H4z', 'M4 9h16', 'M10 9v11'],
  elements: ['M7 3.5a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7z', 'M14 4h6v6h-6z', 'M7 14l3.5 6h-7z', 'M14 14h6v6h-6z'],
  text: ['M5 6V4h14v2', 'M12 4v16', 'M9 20h6'],
  photos: ['M4 5h16v14H4z', 'm4 16 5-5 4 4 2-2 5 5', 'M15.5 8.5h.01'],
  layers: ['m12 3 9 5-9 5-9-5z', 'm3 13 9 5 9-5', 'm3 17.5 9 5 9-5'],
  ai: [
    'M11 3.5l1.9 5.1L18 10.5l-5.1 1.9L11 17.5l-1.9-5.1L4 10.5l5.1-1.9z',
    'M18.5 15.5l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z',
  ],
  templates: ['M4 4h7v7H4z', 'M13 4h7v4h-7z', 'M13 10h7v10h-7z', 'M4 13h7v7H4z'],
  uploads: ['M12 15V4', 'm7.5 8.5 4.5-4.5 4.5 4.5', 'M4 15v5h16v-5'],
  brand: ['M12 3.5 14.6 8.8l5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z'],
  styles: [
    'M12 3a9 9 0 1 0 0 18c1.3 0 1.7-1 1.1-2-.7-1.2.2-2.6 1.6-2.6H17a4 4 0 0 0 4-4C21 6.8 17 3 12 3z',
    'M7.5 11.5h.01',
    'M10 7.5h.01',
    'M15 7.5h.01',
  ],
  background: ['M4 4h16v16H4z', 'M4 12l8-8', 'M4 20 20 4', 'm12 20 8-8'],
  stickers: ['M4 4h16v9l-7 7H4z', 'M13 20v-7h7'],
  draw: ['M4 20l4.5-1L19 8.5 15.5 5 5 15.5z', 'm13.5 7 3.5 3.5'],
  charts: ['M5 20v-8', 'M12 20V4', 'M19 20v-5', 'M3 20h18'],
  video: ['M3 6h12v12H3z', 'm15 10 6-3v10l-6-3'],
  audio: ['M9 18V5l11-2v13', 'M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z', 'M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0z'],
  motion: ['M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z', 'm10 8.5 5.5 3.5-5.5 3.5z'],
  resize: ['M4 9V4h5', 'M20 15v5h-5', 'm4 4 7 7', 'm20 20-7-7'],
  check: ['M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18z', 'm8 12 3 3 5-6'],
  preview: [
    'M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z',
    'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',
  ],
  projects: ['M3 6.5h6.5l2 2.5H21v10.5H3z'],
  planner: ['M4 6h16v14H4z', 'M4 10h16', 'M8 3v5', 'M16 3v5'],
  comments: ['M4 5h16v11H9l-5 4z'],
  share: [
    'M6 9.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
    'M18 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
    'M18 15.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5z',
    'm8.2 10.8 7.6-4.1',
    'm8.2 13.2 7.6 4.1',
  ],
  bio: ['M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1', 'M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1'],
  print: ['M7 8V3h10v5', 'M4 8h16v8H4z', 'M7 13h10v8H7z'],
};

const READY_TABS: EditorTab[] = ['design', 'text', 'photos', 'elements', 'ai', 'layers'];

const SOON_TABS: EditorTab[] = [
  'templates',
  'uploads',
  'brand',
  'styles',
  'background',
  'stickers',
  'draw',
  'charts',
  'video',
  'audio',
  'motion',
  'resize',
  'check',
  'preview',
  'print',
  'projects',
  'planner',
  'comments',
  'share',
  'bio',
];

type TabButtonProps = {
  tab: EditorTab;
  isActive: boolean;
  isSoon: boolean;
  onSelect: (tab: EditorTab) => void;
};

type EditorTabsProps = {
  activeTab: EditorTab | null;
  onSelect: (tab: EditorTab) => void;
};

const TabButton = ({ tab, isActive, isSoon, onSelect }: TabButtonProps) => {
  const access = usePlanAccess();
  const plan = proFeatures.getTabPlan(tab);
  const lockedPlan = plan && !access.hasPlan(plan) ? plan : null;

  return (
    <button
      type="button"
      className={styles.tab}
      aria-pressed={isActive}
      data-soon={isSoon}
      data-pro={lockedPlan !== null}
      onClick={() => onSelect(tab)}
    >
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        {TAB_ICONS[tab].map((path) => (
          <path key={path} d={path} />
        ))}
      </svg>
      <span className={styles.label}>{ui.editorTabs.tabs[tab]}</span>
      {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
    </button>
  );
};

const EditorTabs = ({ activeTab, onSelect }: EditorTabsProps) => {
  const texts = ui.editorTabs;

  return (
    <nav className={styles.tabs} aria-label={texts.label}>
      {READY_TABS.map((tab) => (
        <TabButton key={tab} tab={tab} isActive={activeTab === tab} isSoon={false} onSelect={onSelect} />
      ))}
      <div className={styles.divider} role="separator">
        <span className={styles.dividerLabel}>{texts.soon}</span>
      </div>
      {SOON_TABS.map((tab) => (
        <TabButton key={tab} tab={tab} isActive={activeTab === tab} isSoon onSelect={onSelect} />
      ))}
    </nav>
  );
};

export { EditorTabs };
