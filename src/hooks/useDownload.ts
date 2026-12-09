import { useState } from 'react';
import { FORMATS } from '../content/formats';
import type { Format, TemplateId } from '../content/types';
import { ui } from '../content/ui';
import type { ExportOptions } from '../utils/exportUtils';

type DownloadTarget = {
  template: TemplateId;
  format: Format;
};

type ExportFile = (options: ExportOptions) => Promise<void>;

const getFilename = ({ template, format }: DownloadTarget) => {
  const date = new Date().toISOString().slice(0, 10);
  return `${ui.filePrefix}-${template}-${format}-${date}.png`;
};

const useDownload = (target: DownloadTarget) => {
  const [isExporting, setIsExporting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const download = async (exportFile: ExportFile) => {
    if (isExporting) return;

    const { width, height } = FORMATS[target.format];
    setIsExporting(true);
    setHasError(false);
    try {
      await exportFile({ width, height, filename: getFilename(target) });
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return { isExporting, hasError, download };
};

export { useDownload };
