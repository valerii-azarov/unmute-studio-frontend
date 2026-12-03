import type Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { useMemo, useRef, useState } from 'react';
import { Group } from 'react-konva';
import type { DesignElement, ElementPatch, Palette } from '../../design/types';
import { textLayoutUtils } from '../../utils/textLayoutUtils';
import { BrandNode } from '../BrandNode/BrandNode';
import { ImageNode } from '../ImageNode/ImageNode';
import { RichTextNode } from '../RichTextNode/RichTextNode';
import { ShapeNode } from '../ShapeNode/ShapeNode';
import { elementNodeUtils } from './utils/elementNodeUtils';

type ElementNodeProps = {
  element: DesignElement;
  palette: Palette;
  isEditing: boolean;
  onChange: (id: string, patch: ElementPatch) => void;
  onStartEditing: (id: string) => void;
};

const ElementNode = ({ element, palette, isEditing, onChange, onStartEditing }: ElementNodeProps) => {
  const [liveWidth, setLiveWidth] = useState<number | null>(null);
  const liveRef = useRef<{ width: number; height: number } | null>(null);

  const width = liveWidth ?? element.width;

  const committedLayout = useMemo(() => {
    return element.type === 'text' ? textLayoutUtils.layoutText(element) : null;
  }, [element]);

  const layout = useMemo(() => {
    if (element.type !== 'text') return null;
    if (liveWidth === null) return committedLayout;
    return textLayoutUtils.layoutText({ ...element, width: liveWidth });
  }, [element, liveWidth, committedLayout]);

  const committedHeight = committedLayout?.height ?? element.height;
  const height = layout?.height ?? element.height;

  const handleDragEnd = (event: KonvaEventObject<DragEvent>) => {
    const node = event.target;
    onChange(element.id, { x: node.x() - element.width / 2, y: node.y() - committedHeight / 2 });
  };

  const handleTransformStart = () => {
    liveRef.current = { width: element.width, height: committedHeight };
  };

  const handleTransform = (event: KonvaEventObject<Event>) => {
    const node = event.currentTarget as Konva.Group;
    const start = liveRef.current;
    if (element.type !== 'text' || !start || !elementNodeUtils.isSideResize(node)) return;
    const size = elementNodeUtils.fitTextWidth(element, start.width * node.scaleX());
    elementNodeUtils.applyLiveTextSize(node, size, start.height);
    liveRef.current = size;
    setLiveWidth(size.width);
  };

  const handleTransformEnd = (event: KonvaEventObject<Event>) => {
    const node = event.currentTarget as Konva.Group;
    const scale = elementNodeUtils.takeScale(node);
    const start = liveRef.current ?? { width: element.width, height: committedHeight };
    liveRef.current = null;
    setLiveWidth(null);
    const { size, patch } =
      element.type === 'text'
        ? elementNodeUtils.resizeText(element, start.width, scale)
        : elementNodeUtils.resizeBox(element, scale);
    onChange(element.id, {
      ...patch,
      x: node.x() - size.width / 2,
      y: node.y() - size.height / 2,
      rotation: node.rotation(),
    });
  };

  const handleDoubleTap = () => {
    if (element.type === 'text' && !element.locked) onStartEditing(element.id);
  };

  const renderContent = () => {
    switch (element.type) {
      case 'text':
        return layout && <RichTextNode layout={layout} colors={elementNodeUtils.getTextColors(element, palette)} />;
      case 'image':
        return (
          <ImageNode
            src={element.src}
            focusY={element.focusY}
            fit={element.fit}
            cornerRadius={element.cornerRadius}
            width={width}
            height={height}
            placeholder={palette.line}
            textColor={palette['fg-2']}
          />
        );
      case 'shape':
        return (
          <ShapeNode
            shape={element.shape}
            width={width}
            height={height}
            fill={element.fill ? palette[element.fill] : null}
            stroke={element.stroke ? palette[element.stroke] : null}
            strokeWidth={element.strokeWidth}
            cornerRadius={element.cornerRadius}
          />
        );
      case 'brand':
        return <BrandNode element={element} width={width} height={height} color={palette[element.color]} />;
      default:
        return null;
    }
  };

  return (
    <Group
      id={element.id}
      name="element"
      x={element.x + element.width / 2}
      y={element.y + committedHeight / 2}
      offsetX={width / 2}
      offsetY={height / 2}
      rotation={element.rotation}
      opacity={element.opacity}
      visible={!isEditing && !element.hidden}
      listening={!element.locked && !element.hidden}
      draggable={!element.locked && !isEditing}
      onDblClick={handleDoubleTap}
      onDblTap={handleDoubleTap}
      onDragEnd={handleDragEnd}
      onTransformStart={handleTransformStart}
      onTransform={handleTransform}
      onTransformEnd={handleTransformEnd}
    >
      {renderContent()}
    </Group>
  );
};

export { ElementNode };
