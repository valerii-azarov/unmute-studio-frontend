import Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useEffect, useRef, type RefObject } from 'react';
import { selectionUtils } from '../design/selectionUtils';
import { useDesign } from './useDesign';
import { useLatestRef } from './useLatestRef';

const LONG_PRESS_MS = 500;
const LONG_PRESS_VIBRATION_MS = 12;
const MARQUEE_START_PX = 4;

type Point = {
  x: number;
  y: number;
};

type StageSelectionOptions = {
  stageRef: RefObject<Konva.Stage | null>;
  scale: number;
};

const isMultiKey = (event: PointerEvent | MouseEvent) => event.shiftKey || event.metaKey || event.ctrlKey;

const getRect = (start: Point, end: Point) => ({
  x: Math.min(start.x, end.x),
  y: Math.min(start.y, end.y),
  width: Math.abs(end.x - start.x),
  height: Math.abs(end.y - start.y),
});

const findElementsIn = (stage: Konva.Stage, rect: ReturnType<typeof getRect>) => {
  return stage
    .find('.element')
    .filter((node) => node.isListening() && node.isVisible())
    .filter((node) => Konva.Util.haveIntersection(rect, node.getClientRect({ relativeTo: stage })))
    .map((node) => node.id());
};

const useStageSelection = ({ stageRef, scale }: StageSelectionOptions) => {
  const design = useDesign();
  const designRef = useLatestRef(design);
  const marqueeRef = useRef<Konva.Rect>(null);
  const longPressRef = useRef<number | null>(null);
  const skipClickRef = useRef(false);
  const stopMarqueeRef = useRef<(() => void) | null>(null);

  const cancelLongPress = () => {
    if (longPressRef.current !== null) window.clearTimeout(longPressRef.current);
    longPressRef.current = null;
  };

  useEffect(() => {
    return () => {
      cancelLongPress();
      stopMarqueeRef.current?.();
    };
  }, []);

  const getStagePoint = (event: PointerEvent): Point | null => {
    const stage = stageRef.current;
    if (!stage) return null;

    stage.setPointersPositions(event);
    return stage.getRelativePointerPosition();
  };

  const cancel = () => {
    cancelLongPress();
    stopMarqueeRef.current?.();
  };

  const startMarquee = (event: PointerEvent, isAdding: boolean) => {
    const start = getStagePoint(event);
    const rect = marqueeRef.current;
    if (!start || !rect) return;

    let isActive = false;
    const baseIds = isAdding ? designRef.current.selectedIds : [];

    const handleMove = (moveEvent: PointerEvent) => {
      const point = getStagePoint(moveEvent);
      if (!point) return;

      const distance = Math.max(Math.abs(point.x - start.x), Math.abs(point.y - start.y)) * scale;
      if (!isActive && distance < MARQUEE_START_PX) return;

      isActive = true;
      rect.setAttrs({ ...getRect(start, point), visible: true });
      rect.getLayer()?.batchDraw();
    };

    const handleUp = (upEvent: PointerEvent) => {
      const point = getStagePoint(upEvent);
      const stage = stageRef.current;
      stop();
      if (!isActive || !point || !stage) return;

      designRef.current.selectIds([...baseIds, ...findElementsIn(stage, getRect(start, point))]);
    };

    const stop = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', stop);
      rect.visible(false);
      rect.getLayer()?.batchDraw();
      stopMarqueeRef.current = null;
    };

    stopMarqueeRef.current?.();
    stopMarqueeRef.current = stop;
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', stop);
  };

  const startLongPress = (id: string, previousIds: string[]) => {
    cancelLongPress();
    longPressRef.current = window.setTimeout(() => {
      longPressRef.current = null;
      const { document, selectIds } = designRef.current;
      const group = selectionUtils.expandGroups([id], document.elements);
      const isSelected = previousIds.includes(id);
      selectIds(isSelected ? previousIds.filter((selected) => !group.includes(selected)) : [...previousIds, ...group]);
      skipClickRef.current = true;
      navigator.vibrate?.(LONG_PRESS_VIBRATION_MS);
    }, LONG_PRESS_MS);
  };

  const pickElement = (id: string) => {
    const { selected, document, select, selectOnly } = designRef.current;
    const target = document.elements.find((element) => element.id === id);
    const isInsideGroup = Boolean(selected?.groupId) && target?.groupId === selected?.groupId;
    if (isInsideGroup) return selectOnly(id);

    select(id);
  };

  const handlePointerDown = (event: KonvaEventObject<PointerEvent>) => {
    const { editingId, selectedIds, toggleSelect, select } = designRef.current;
    if (editingId && window.document.activeElement instanceof HTMLElement) window.document.activeElement.blur();
    skipClickRef.current = false;
    const target = event.target;
    if (target.findAncestor('Transformer', true)) return;

    const node = target.findAncestor('.element', true);
    const isAdding = isMultiKey(event.evt);
    if (!node) {
      if (!isAdding) select(null);
      startMarquee(event.evt, isAdding);
      return;
    }

    const id = node.id();
    if (isAdding) {
      toggleSelect(id);
      skipClickRef.current = true;
      return;
    }

    if (event.evt.pointerType === 'touch') startLongPress(id, selectedIds);
    if (!selectedIds.includes(id)) pickElement(id);
  };

  const handleClick = (event: KonvaEventObject<MouseEvent | TouchEvent>) => {
    cancelLongPress();
    if (skipClickRef.current) return;

    const { selectedIds, document, select, requestProperties } = designRef.current;
    const node = event.target.findAncestor('.element', true);
    if (node) requestProperties();
    if (!node || selectedIds.length < 2 || !selectedIds.includes(node.id())) return;
    if (selectionUtils.isWholeGroup(selectedIds, document.elements)) return;

    select(node.id());
  };

  return { marqueeRef, handlePointerDown, handleClick, cancelLongPress, cancel };
};

export { useStageSelection };
