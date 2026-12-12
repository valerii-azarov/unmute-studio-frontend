import { exportConfig, type ExportResolution } from '../../../config/exportConfig';
import { ui } from '../../../content/ui';
import { pluralUtils } from '../../../utils/pluralUtils';
import type { Size } from '../../../utils/exportUtils';
import type { ExportKind } from '../../../utils/stageExportUtils';

const TEXTS = ui.exportDialog;

type SummaryInput = {
  kind: ExportKind;
  resolution: ExportResolution;
  pageCount: number;
  size: Size;
};

const getAllPages = (pageCount: number) => Array.from({ length: pageCount }, (_, index) => index);

const togglePage = (pages: number[], index: number) => {
  if (!pages.includes(index)) return [...pages, index].sort((first, second) => first - second);
  if (pages.length === 1) return pages;
  return pages.filter((page) => page !== index);
};

const getResolutionSize = (size: Size, resolution: ExportResolution): Size => {
  const ratio = exportConfig.pixelRatios[resolution];
  return { width: Math.round(size.width * ratio), height: Math.round(size.height * ratio) };
};

const getSummary = ({ kind, resolution, pageCount, size }: SummaryInput) => {
  const fileCount = kind === 'pdf' ? 1 : pageCount;
  const { width, height } = getResolutionSize(size, resolution);
  return TEXTS.summary
    .replace('{files}', pluralUtils.formatCount(fileCount, TEXTS.fileForms))
    .replace('{width}', String(width))
    .replace('{height}', String(height));
};

const exportDialogUtils = {
  getAllPages,
  togglePage,
  getResolutionSize,
  getSummary,
};

export { exportDialogUtils };
