import { ui } from '../../../content/ui';
import type { DesignDocument } from '../../../design/types';

const TEXTS = ui.freeMode.layers;
const PLURAL_TENS = 100;
const PLURAL_TEENS_START = 11;
const PLURAL_TEENS_END = 14;
const PLURAL_UNITS = 10;
const PLURAL_FEW_START = 2;
const PLURAL_FEW_END = 4;

const getPluralIndex = (count: number) => {
  const tens = count % PLURAL_TENS;
  const units = count % PLURAL_UNITS;
  if (tens >= PLURAL_TEENS_START && tens <= PLURAL_TEENS_END) return 2;
  if (units === 1) return 0;
  if (units >= PLURAL_FEW_START && units <= PLURAL_FEW_END) return 1;
  return 2;
};

const formatCount = (count: number) => `${count} ${TEXTS.layerForms[getPluralIndex(count)]}`;

const formatPage = (pageIndex: number, pageCount: number) => {
  if (pageCount <= 1) return TEXTS.singlePage;
  return TEXTS.page.replace('{page}', String(pageIndex + 1)).replace('{count}', String(pageCount));
};

const getBackgroundKind = (document: DesignDocument) => {
  return document.backgroundGradient ? TEXTS.backgroundKinds.gradient : TEXTS.backgroundKinds.color;
};

const layersPanelUtils = {
  formatCount,
  formatPage,
  getBackgroundKind,
};

export { layersPanelUtils };
