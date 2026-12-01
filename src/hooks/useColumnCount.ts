import { useEffect, useState } from 'react';

type ColumnBreakpoint = {
  minWidth: number;
  columns: number;
};

const getColumnCount = (breakpoints: ColumnBreakpoint[], fallback: number) => {
  const match = breakpoints.find((breakpoint) => window.matchMedia(`(min-width: ${breakpoint.minWidth}px)`).matches);
  return match ? match.columns : fallback;
};

const useColumnCount = (breakpoints: ColumnBreakpoint[], fallback: number) => {
  const [count, setCount] = useState(() => getColumnCount(breakpoints, fallback));

  useEffect(() => {
    const queries = breakpoints.map((breakpoint) => window.matchMedia(`(min-width: ${breakpoint.minWidth}px)`));
    const update = () => setCount(getColumnCount(breakpoints, fallback));
    queries.forEach((query) => query.addEventListener('change', update));
    return () => {
      queries.forEach((query) => query.removeEventListener('change', update));
    };
  }, [breakpoints, fallback]);

  return count;
};

export { useColumnCount, type ColumnBreakpoint };
