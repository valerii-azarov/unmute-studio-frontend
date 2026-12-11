import type { EditorTab } from './types';

const PRO_TABS: EditorTab[] = [
  'ai',
  'brand',
  'video',
  'audio',
  'motion',
  'resize',
  'check',
  'planner',
  'comments',
  'bio',
];

const proFeatures = {
  isProTab: (tab: EditorTab) => PRO_TABS.includes(tab),
};

export { proFeatures };
