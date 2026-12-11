import { ui } from '../../../content/ui';
import type { DesignDocument } from '../../../design/types';
import { pluralUtils } from '../../../utils/pluralUtils';

const TEXTS = ui.freeMode.layers;

const formatCount = (count: number) => pluralUtils.formatCount(count, TEXTS.layerForms);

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
