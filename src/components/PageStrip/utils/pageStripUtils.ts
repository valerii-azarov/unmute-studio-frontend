const COUNT_DIGITS = 2;

const formatCount = (value: number) => String(value).padStart(COUNT_DIGITS, '0');

const pageStripUtils = {
  formatCount,
};

export { pageStripUtils };
