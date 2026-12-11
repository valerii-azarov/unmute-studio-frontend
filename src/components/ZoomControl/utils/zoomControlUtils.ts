const PERCENT = 100;
const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.userAgent);
const COMMAND = IS_MAC ? '⌘' : 'Ctrl ';

const formatPercent = (scale: number) => `${Math.round(scale * PERCENT)}%`;

const getShortcuts = () => ({
  zoomIn: `${COMMAND}+`,
  zoomOut: `${COMMAND}−`,
  fit: '⇧1',
  selection: '⇧2',
  actual: '⇧0',
});

const zoomControlUtils = {
  formatPercent,
  getShortcuts,
};

export { zoomControlUtils };
