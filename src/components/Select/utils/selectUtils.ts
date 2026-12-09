const getNextIndex = (key: string, active: number, last: number) => {
  if (key === 'ArrowDown') return Math.min(last, active + 1);
  if (key === 'ArrowUp') return Math.max(0, active - 1);
  if (key === 'Home') return 0;
  if (key === 'End') return last;

  return null;
};

const selectUtils = {
  getNextIndex,
};

export { selectUtils };
