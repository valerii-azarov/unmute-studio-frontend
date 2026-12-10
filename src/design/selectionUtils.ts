import { guideUtils, type Box } from '../utils/guideUtils';
import { textLayoutUtils } from '../utils/textLayoutUtils';
import type { DesignElement, ElementUpdate } from './types';

type AlignMode = 'left' | 'centerX' | 'right' | 'top' | 'centerY' | 'bottom';

type DistributeAxis = 'x' | 'y';

type Bounds = Box;

type CopyOptions = {
  offset: number;
  createId: () => string;
};

const DEGREES_TO_RADIANS = Math.PI / 180;
const MIN_DISTRIBUTED = 3;

const getHeight = (element: DesignElement) => {
  return element.type === 'text' ? textLayoutUtils.layoutText(element).height : element.height;
};

const getBounds = (element: DesignElement): Bounds => {
  const height = getHeight(element);
  const angle = element.rotation * DEGREES_TO_RADIANS;
  const cos = Math.abs(Math.cos(angle));
  const sin = Math.abs(Math.sin(angle));
  const width = element.width * cos + height * sin;
  const rotatedHeight = element.width * sin + height * cos;
  const centerX = element.x + element.width / 2;
  const centerY = element.y + height / 2;
  return { x: centerX - width / 2, y: centerY - rotatedHeight / 2, width, height: rotatedHeight };
};

const getUnion = (elements: DesignElement[]): Bounds => guideUtils.getUnion(elements.map(getBounds));

const expandGroups = (ids: string[], elements: DesignElement[]) => {
  const picked = new Set(ids);
  const groups = new Set(
    elements.filter((element) => picked.has(element.id) && element.groupId).map((element) => element.groupId),
  );
  return elements
    .filter((element) => picked.has(element.id) || (element.groupId !== undefined && groups.has(element.groupId)))
    .map((element) => element.id);
};

const isWholeGroup = (ids: string[], elements: DesignElement[]) => {
  const selected = elements.filter((element) => ids.includes(element.id));
  const groupId = selected[0]?.groupId;
  if (!groupId || selected.some((element) => element.groupId !== groupId)) return false;

  return elements.filter((element) => element.groupId === groupId).length === selected.length;
};

const copyElements = (elements: DesignElement[], { offset, createId }: CopyOptions) => {
  const groupIds = new Map<string, string>();
  const getGroupId = (groupId: string | undefined) => {
    if (!groupId) return undefined;
    if (!groupIds.has(groupId)) groupIds.set(groupId, createId());
    return groupIds.get(groupId);
  };

  return elements.map((element): DesignElement => {
    const copy = { ...element, id: createId(), x: element.x + offset, y: element.y + offset, fromTemplate: false };
    return { ...copy, groupId: getGroupId(element.groupId) };
  });
};

const groupElements = (elements: DesignElement[], ids: string[], groupId: string) => {
  const picked = new Set(ids);
  const members = elements.filter((element) => picked.has(element.id)).map((element) => ({ ...element, groupId }));
  const topIndex = elements.findLastIndex((element) => picked.has(element.id));
  const before = elements.slice(0, topIndex + 1).filter((element) => !picked.has(element.id));
  const after = elements.slice(topIndex + 1);
  return [...before, ...members, ...after];
};

const ungroupElements = (elements: DesignElement[], ids: string[]) => {
  const groups = new Set(elements.filter((element) => ids.includes(element.id)).map((element) => element.groupId));
  return elements.map((element) => {
    if (!element.groupId || !groups.has(element.groupId)) return element;

    const { groupId: _groupId, ...rest } = element;
    return rest.type === 'image' ? { ...rest, collage: undefined } : rest;
  });
};

const getAlignShift = (box: Bounds, frame: Bounds, mode: AlignMode) => {
  switch (mode) {
    case 'left':
      return { x: frame.x - box.x, y: 0 };
    case 'centerX':
      return { x: frame.x + frame.width / 2 - (box.x + box.width / 2), y: 0 };
    case 'right':
      return { x: frame.x + frame.width - (box.x + box.width), y: 0 };
    case 'top':
      return { x: 0, y: frame.y - box.y };
    case 'centerY':
      return { x: 0, y: frame.y + frame.height / 2 - (box.y + box.height / 2) };
    case 'bottom':
      return { x: 0, y: frame.y + frame.height - (box.y + box.height) };
  }
};

const align = (elements: DesignElement[], mode: AlignMode, frame: Bounds): ElementUpdate[] => {
  return elements.map((element) => {
    const shift = getAlignShift(getBounds(element), frame, mode);
    return { id: element.id, patch: { x: element.x + shift.x, y: element.y + shift.y } };
  });
};

const alignAsBlock = (elements: DesignElement[], mode: AlignMode, frame: Bounds): ElementUpdate[] => {
  const shift = getAlignShift(getUnion(elements), frame, mode);
  return elements.map((element) => ({ id: element.id, patch: { x: element.x + shift.x, y: element.y + shift.y } }));
};

const distribute = (elements: DesignElement[], axis: DistributeAxis): ElementUpdate[] => {
  if (elements.length < MIN_DISTRIBUTED) return [];

  const size = axis === 'x' ? 'width' : 'height';
  const items = elements
    .map((element) => ({ element, box: getBounds(element) }))
    .sort((a, b) => a.box[axis] - b.box[axis]);
  const first = items[0].box;
  const last = items[items.length - 1].box;
  const occupied = items.reduce((sum, { box }) => sum + box[size], 0);
  const gap = (last[axis] + last[size] - first[axis] - occupied) / (items.length - 1);
  let cursor = first[axis];
  return items.map(({ element, box }) => {
    const shift = cursor - box[axis];
    cursor += box[size] + gap;
    return { id: element.id, patch: { [axis]: element[axis] + shift } };
  });
};

const selectionUtils = {
  MIN_DISTRIBUTED,
  getHeight,
  getUnion,
  expandGroups,
  isWholeGroup,
  copyElements,
  groupElements,
  ungroupElements,
  align,
  alignAsBlock,
  distribute,
};

export { selectionUtils, type AlignMode, type DistributeAxis };
