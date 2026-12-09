import type Konva from 'konva';
import { useState, type RefObject } from 'react';
import { FORMATS } from '../content/formats';
import { ui } from '../content/ui';
import type { DesignDocument } from '../design/types';
import { stageExportUtils } from '../utils/stageExportUtils';

const getFilename = ({ template, format }: DesignDocument) => {
  const date = new Date().toISOString().slice(0, 10);
  return `${ui.filePrefix}-${template}-${format}-${date}.png`;
};

const useStageDownload = (
  stageRef: RefObject<Konva.Stage | null>,
  document: DesignDocument,
  beforeExport: () => void,
) => {
  const [isExporting, setIsExporting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const download = async () => {
    const stage = stageRef.current;
    if (!stage || isExporting) return;

    setIsExporting(true);
    setHasError(false);
    beforeExport();
    try {
      const { width, height } = FORMATS[document.format];
      await stageExportUtils.exportStagePng(stage, { width, height, filename: getFilename(document) });
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return { isExporting, hasError, download };
};

export { useStageDownload };
