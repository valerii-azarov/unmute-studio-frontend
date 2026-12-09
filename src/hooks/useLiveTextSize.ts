import type Konva from 'konva';
import { useMemo, useRef, useState } from 'react';
import { elementNodeUtils } from '../canvas/ElementNode/utils/elementNodeUtils';
import type { DesignElement } from '../design/types';
import { textLayoutUtils } from '../utils/textLayoutUtils';

type Size = {
  width: number;
  height: number;
};

const useLiveTextSize = (element: DesignElement) => {
  const [liveWidth, setLiveWidth] = useState<number | null>(null);
  const startRef = useRef<Size | null>(null);

  const committedLayout = useMemo(() => {
    return element.type === 'text' ? textLayoutUtils.layoutText(element) : null;
  }, [element]);

  const layout = useMemo(() => {
    if (element.type !== 'text') return null;
    if (liveWidth === null) return committedLayout;
    return textLayoutUtils.layoutText({ ...element, width: liveWidth });
  }, [element, liveWidth, committedLayout]);

  const committedHeight = committedLayout?.height ?? element.height;

  const startResize = () => {
    startRef.current = { width: element.width, height: committedHeight };
  };

  const updateResize = (node: Konva.Group) => {
    const start = startRef.current;
    if (element.type !== 'text' || !start || !elementNodeUtils.isSideResize(node)) return;

    const size = elementNodeUtils.fitTextWidth(element, start.width * node.scaleX());
    elementNodeUtils.applyLiveTextSize(node, size, start.height);
    startRef.current = size;
    setLiveWidth(size.width);
  };

  const finishResize = () => {
    const start = startRef.current ?? { width: element.width, height: committedHeight };
    startRef.current = null;
    setLiveWidth(null);
    return start;
  };

  return {
    layout,
    width: liveWidth ?? element.width,
    height: layout?.height ?? element.height,
    committedHeight,
    startResize,
    updateResize,
    finishResize,
  };
};

export { useLiveTextSize };
