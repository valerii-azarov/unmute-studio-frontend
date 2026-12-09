import { useRef, useState, type PointerEvent } from 'react';
import { layerDragUtils, type LayerDrag } from '../utils/layerDragUtils';

type LayerDragOptions = {
  rowCount: number;
  onDrop: (id: string, targetIndex: number) => void;
};

const useLayerDrag = ({ rowCount, onDrop }: LayerDragOptions) => {
  const [drag, setDrag] = useState<LayerDrag | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  const start = (event: PointerEvent<HTMLButtonElement>, id: string, index: number) => {
    const row = event.currentTarget.closest('li');
    const list = listRef.current;
    if (!row || !list) return;

    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
    setDrag({
      id,
      startY: event.clientY,
      startIndex: index,
      step: row.offsetHeight + gap,
      offset: 0,
      targetIndex: index,
    });
  };

  const move = (event: PointerEvent<HTMLButtonElement>) => {
    if (!drag) return;

    const offset = event.clientY - drag.startY;
    setDrag({ ...drag, offset, targetIndex: layerDragUtils.getTargetIndex(drag, offset, rowCount) });
  };

  const end = () => {
    if (!drag) return;

    if (drag.targetIndex !== drag.startIndex) onDrop(drag.id, drag.targetIndex);
    setDrag(null);
  };

  const getShiftY = (id: string, index: number) => {
    if (drag?.id === id) return drag.offset;
    return layerDragUtils.getRowShift(drag, index);
  };

  return { listRef, draggedId: drag?.id ?? null, start, move, end, getShiftY };
};

export { useLayerDrag };
