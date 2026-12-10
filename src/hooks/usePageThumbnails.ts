import type Konva from 'konva';
import { useEffect, useState, type RefObject } from 'react';
import { FORMATS } from '../content/formats';
import type { DesignDocument } from '../design/types';
import { stageExportUtils } from '../utils/stageExportUtils';

const RENDER_DELAY_MS = 500;

type PageThumbnailsOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  document: DesignDocument;
  pageCount: number;
};

const usePageThumbnails = ({ stageRef, document, pageCount }: PageThumbnailsOptions) => {
  const [thumbnails, setThumbnails] = useState<string[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const stage = stageRef.current;
      if (stage) setThumbnails(stageExportUtils.renderThumbnails(stage, FORMATS[document.format], pageCount));
    }, RENDER_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [stageRef, document, pageCount]);

  return thumbnails;
};

export { usePageThumbnails };
