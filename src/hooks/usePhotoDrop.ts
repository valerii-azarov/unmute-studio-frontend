import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useRef, type RefObject } from 'react';
import { photoDropUtils } from '../design/photoDropUtils';
import { useDesign } from './useDesign';

type PhotoDropOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  scale: number;
};

const containsPoint = (rect: Konva.IRect, point: Konva.Vector2d) => {
  return point.x >= rect.x && point.x <= rect.x + rect.width && point.y >= rect.y && point.y <= rect.y + rect.height;
};

const usePhotoDrop = ({ stageRef, scale }: PhotoDropOptions) => {
  const { document, selectedIds, replaceElements } = useDesign();
  const highlightRef = useRef<Konva.Rect>(null);
  const draggedIdRef = useRef<string | null>(null);

  const findTargetNode = (excludedId: string | null) => {
    const stage = stageRef.current;
    const pointer = stage?.getPointerPosition();
    if (!stage || !pointer) return null;

    const candidates = [...document.elements].reverse().filter(photoDropUtils.isDropTarget);
    for (const candidate of candidates) {
      if (candidate.id === excludedId) continue;
      const node = stage.findOne(`#${candidate.id}`);
      if (node && containsPoint(node.getClientRect(), pointer)) return { element: candidate, node };
    }
    return null;
  };

  const showHighlight = (node: Konva.Node | null) => {
    const highlight = highlightRef.current;
    if (!highlight) return;

    if (!node) {
      highlight.visible(false);
      return;
    }
    const rect = node.getClientRect();
    highlight.setAttrs({
      x: rect.x / scale,
      y: rect.y / scale,
      width: rect.width / scale,
      height: rect.height / scale,
    });
    highlight.visible(true);
  };

  const handleDragStart = (event: KonvaEventObject<DragEvent>) => {
    const id = event.target.id();
    const dragged = document.elements.find((element) => element.id === id);
    const isSingle = selectedIds.length <= 1;
    draggedIdRef.current = dragged && isSingle && photoDropUtils.canCarryPhoto(dragged) ? id : null;
  };

  const handleDragMove = () => {
    if (draggedIdRef.current) showHighlight(findTargetNode(draggedIdRef.current)?.node ?? null);
  };

  const restoreNode = (node: Konva.Node, id: string) => {
    const element = document.elements.find((candidate) => candidate.id === id);
    if (element) node.position({ x: element.x + element.width / 2, y: element.y + element.height / 2 });
  };

  const handleDragEnd = (event: KonvaEventObject<DragEvent>, coalesceKey: string) => {
    const draggedId = draggedIdRef.current;
    draggedIdRef.current = null;
    showHighlight(null);
    if (!draggedId) return;

    const target = findTargetNode(draggedId);
    const result = photoDropUtils.dropPhoto(document.elements, draggedId, target?.element.id ?? null);
    if (!result) return;

    replaceElements(result.elements, { coalesceKey, selectedIds: [result.selectedId] });
    if (result.elements.some((element) => element.id === draggedId)) restoreNode(event.target, draggedId);
  };

  return { highlightRef, handleDragStart, handleDragMove, handleDragEnd, showHighlight, findTargetNode };
};

export { usePhotoDrop };
