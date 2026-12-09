const DESKTOP_MIN_WIDTH = 900;
const TABLET_MIN_WIDTH = 640;

const layoutConfig = {
  desktopMinWidth: DESKTOP_MIN_WIDTH,
  tabletMinWidth: TABLET_MIN_WIDTH,
  desktopQuery: `(min-width: ${DESKTOP_MIN_WIDTH}px)`,
  mobileQuery: `(max-width: ${DESKTOP_MIN_WIDTH - 1}px)`,
  touchQuery: '(hover: none) and (pointer: coarse)',
  coarsePointerQuery: '(pointer: coarse)',
};

export { layoutConfig };
