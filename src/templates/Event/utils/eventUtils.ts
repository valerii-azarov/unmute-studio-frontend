import type { Format, Values } from '../../../content/types';
import { ui } from '../../../content/ui';
import { fitUtils } from '../../../utils/fitUtils';

const TITLE_WIDTH = 920;

const TITLE_STEPS: Record<Format, [number, number][]> = {
  post: [
    [16, 120],
    [30, 100],
    [Infinity, 84],
  ],
  square: [
    [16, 104],
    [30, 88],
    [Infinity, 76],
  ],
  story: [
    [16, 136],
    [30, 116],
    [Infinity, 96],
  ],
};

type EventRow = {
  key: 'date' | 'time' | 'place';
  label: string;
  value: string;
};

const getDay = (date: string) => {
  return date.match(/\d{1,2}/)?.[0] ?? null;
};

const getTitleSize = (title: string, format: Format) => {
  return fitUtils.fitFontSize(title, { steps: TITLE_STEPS[format], width: TITLE_WIDTH });
};

const getRows = (values: Values): EventRow[] => {
  const rows: EventRow[] = [
    { key: 'date', label: ui.event.date, value: values.date },
    { key: 'time', label: ui.event.time, value: values.time },
    { key: 'place', label: ui.event.place, value: values.place },
  ];
  return rows.filter((row) => row.value.trim());
};

const eventUtils = {
  getDay,
  getTitleSize,
  getRows,
};

export { eventUtils, type EventRow };
