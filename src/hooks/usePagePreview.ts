import type Konva from 'konva';
import { useRef, type RefObject } from 'react';
import { FORMATS } from '../content/formats';
import type { DesignDocument } from '../design/types';
import { stageExportUtils } from '../utils/stageExportUtils';

const FIRST_PAGE = 0;

type RenderedPreview = {
  parts: unknown[];
  url: string | null;
};

const usePagePreview = (stageRef: RefObject<Konva.Stage | null>, document: DesignDocument) => {
  const renderedRef = useRef<RenderedPreview | null>(null);

  const getPreview = () => {
    const stage = stageRef.current;
    if (!stage) return null;

    const parts = stageExportUtils.getPageParts(stage, document, FIRST_PAGE);
    const rendered = renderedRef.current;
    if (rendered && stageExportUtils.isSameParts(parts, rendered.parts)) return rendered.url;

    const url = stageExportUtils.renderPreview(stage, FORMATS[document.format]);
    renderedRef.current = { parts, url };
    return url;
  };

  return getPreview;
};

export { usePagePreview };
