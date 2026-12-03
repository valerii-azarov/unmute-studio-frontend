const DESKTOP_MIN_WIDTH = 900;

const layoutConfig = {
  desktopMinWidth: DESKTOP_MIN_WIDTH,
  mobileQuery: `(max-width: ${DESKTOP_MIN_WIDTH - 1}px)`,
  touchQuery: '(hover: none) and (pointer: coarse)',
};

export { layoutConfig };
