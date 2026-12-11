import type Konva from 'konva';
import { useEffect, useRef, useState, type RefObject } from 'react';
import { FORMATS } from '../content/formats';
import type { DesignDocument } from '../design/types';
import { stageExportUtils } from '../utils/stageExportUtils';

const RENDER_DELAY_MS = 500;

type PageThumbnailsOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  document: DesignDocument;
  pageCount: number;
  width?: number;
};

const usePageThumbnails = ({ stageRef, document, pageCount, width }: PageThumbnailsOptions) => {
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const partsRef = useRef<unknown[][]>([]);

  useEffect(() => {
    const renderChanged = (stage: Konva.Stage) => {
      const pages = Array.from({ length: pageCount }, (_, index) => index);
      const parts = pages.map((index) => stageExportUtils.getPageParts(stage, document, index));
      const changed = pages.filter((index) => !stageExportUtils.isSameParts(parts[index], partsRef.current[index]));
      partsRef.current = parts;
      if (!changed.length && thumbnails.length === pageCount) return;

      const rendered = changed.length
        ? stageExportUtils.renderThumbnails(stage, FORMATS[document.format], changed, width)
        : [];
      setThumbnails((previous) => pages.map((index) => rendered[changed.indexOf(index)] ?? previous[index]));
    };

    const timer = window.setTimeout(() => {
      if (stageRef.current) renderChanged(stageRef.current);
    }, RENDER_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [stageRef, document, pageCount, width, thumbnails.length]);

  return thumbnails;
};

export { usePageThumbnails };
