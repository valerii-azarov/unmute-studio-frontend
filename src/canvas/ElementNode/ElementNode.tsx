import Konva from 'konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import { memo } from 'react';
import { Group } from 'react-konva';
import type { DesignElement, ElementPatch, Palette } from '../../design/types';
import type { FocusPatch } from '../../hooks/useFramingDrag';
import { useLiveTextSize } from '../../hooks/useLiveTextSize';
import { personFrontUtils } from '../../design/personFrontUtils';
import { BrandNode } from '../BrandNode/BrandNode';
import { IconNode } from '../IconNode/IconNode';
import { ImageNode } from '../ImageNode/ImageNode';
import { QrNode } from '../QrNode/QrNode';
import { RichTextNode } from '../RichTextNode/RichTextNode';
import { ShapeNode } from '../ShapeNode/ShapeNode';
import { StickerNode } from '../StickerNode/StickerNode';
import { TableNode } from '../TableNode/TableNode';
import { elementNodeUtils } from './utils/elementNodeUtils';

type ElementNodeProps = {
  element: DesignElement;
  palette: Palette;
  isEditing: boolean;
  isFraming: boolean;
  isFront?: boolean;
  onChange: (id: string, patch: ElementPatch) => void;
  onFocusChange: (id: string, patch: FocusPatch) => void;
  onFocusEnd: () => void;
  onStartEditing: (id: string) => void;
};

const ElementNode = memo((props: ElementNodeProps) => {
  const { element, palette, isEditing, isFraming, isFront = false, onChange, onFocusChange, onFocusEnd } = props;
  const { onStartEditing } = props;
  const { layout, width, height, committedHeight, startResize, updateResize, finishResize } = useLiveTextSize(element);

  const handleDragEnd = (event: KonvaEventObject<DragEvent>) => {
    const node = event.target;
    onChange(element.id, { x: node.x() - element.width / 2, y: node.y() - committedHeight / 2 });
  };

  const handleTransform = (event: KonvaEventObject<Event>) => {
    if (event.currentTarget instanceof Konva.Group) updateResize(event.currentTarget);
  };

  const handleTransformEnd = (event: KonvaEventObject<Event>) => {
    const node = event.currentTarget;
    const scale = elementNodeUtils.takeScale(node);
    const start = finishResize();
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

  const handleFocusChange = (patch: FocusPatch) => onFocusChange(element.id, patch);

  const handleDoubleTap = () => {
    if (!element.locked) onStartEditing(element.id);
  };

  const renderContent = () => {
    switch (element.type) {
      case 'text':
        return (
          layout && (
            <RichTextNode
              layout={layout}
              colors={elementNodeUtils.getTextColors(element, palette)}
              effect={elementNodeUtils.getTextEffect(element, palette)}
              photoSrc={element.photoFill}
            />
          )
        );
      case 'image':
        return (
          <ImageNode
            element={isFront ? personFrontUtils.toFront(element) : personFrontUtils.toBase(element)}
            palette={palette}
            edits={element.edits}
            form={element.form}
            renderSide={elementNodeUtils.getPhotoRenderSide(element)}
            width={width}
            height={height}
            placeholder={palette.line}
            textColor={palette['fg-2']}
            isFraming={isFraming}
            onFocusChange={handleFocusChange}
            onFocusEnd={onFocusEnd}
          />
        );
      case 'shape':
        return (
          <ShapeNode
            element={element}
            width={width}
            height={height}
            fill={element.fill ? palette[element.fill] : null}
            stroke={element.stroke ? palette[element.stroke] : null}
          />
        );
      case 'brand':
        return <BrandNode element={element} width={width} height={height} color={palette[element.color]} />;
      case 'qr':
        return (
          <QrNode
            value={element.value}
            width={width}
            height={height}
            color={palette[element.color]}
            background={element.background ? palette[element.background] : null}
          />
        );
      case 'sticker':
        return (
          <StickerNode
            element={element}
            width={width}
            height={height}
            color={palette[element.color]}
            textColor={palette[element.textColor ?? 'bg']}
          />
        );
      case 'icon':
        return <IconNode element={element} width={width} height={height} color={palette[element.color]} />;
      case 'table':
        return (
          <TableNode
            element={element}
            width={width}
            color={palette[element.color]}
            lineColor={palette[element.lineColor]}
          />
        );
    }
  };

  const frontAttrs = isFront ? { [personFrontUtils.SOURCE_ATTR]: element.id } : {};

  const flip = {
    x: element.flipX ? width : 0,
    y: element.flipY ? height : 0,
    scaleX: element.flipX ? -1 : 1,
    scaleY: element.flipY ? -1 : 1,
  };

  return (
    <Group
      id={isFront ? undefined : element.id}
      name={isFront ? personFrontUtils.FRONT_NAME : 'element'}
      {...frontAttrs}
      x={element.x + element.width / 2}
      y={element.y + committedHeight / 2}
      offsetX={width / 2}
      offsetY={height / 2}
      rotation={element.rotation}
      opacity={element.opacity}
      visible={!isEditing && !element.hidden}
      listening={!isFront && !element.locked && !element.hidden}
      draggable={!isFront && !element.locked && !isEditing && !isFraming}
      onDblClick={handleDoubleTap}
      onDblTap={handleDoubleTap}
      onDragEnd={handleDragEnd}
      onTransformStart={startResize}
      onTransform={handleTransform}
      onTransformEnd={handleTransformEnd}
    >
      <Group {...flip}>{renderContent()}</Group>
    </Group>
  );
});

export { ElementNode };
