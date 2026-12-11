import { useMemo, type ReactNode } from 'react';
import { Group, Image, Rect, Shape } from 'react-konva';
import type { ImageElement, Palette } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { useBackdropSrc } from '../../hooks/useBackdropSrc';
import { useFramingDrag, type FocusPatch } from '../../hooks/useFramingDrag';
import { useImageElement } from '../../hooks/useImageElement';
import { usePhotoCanvas } from '../../hooks/usePhotoCanvas';
import { usePhotoDecor } from '../../hooks/usePhotoDecor';
import { photoFormUtils } from '../../photo/photoFormUtils';
import type { PhotoEdits, PhotoForm } from '../../photo/photoTypes';
import { EmptyFrameNode } from '../EmptyFrameNode/EmptyFrameNode';
import { MissingPhotoNode } from '../MissingPhotoNode/MissingPhotoNode';
import { canvasUtils, HIT_FILL } from '../canvasUtils';
import { imageNodeUtils } from './utils/imageNodeUtils';

const FRAMING_GHOST_OPACITY = 0.35;

type ImageNodeProps = {
  element: ImageElement;
  palette: Palette;
  edits?: PhotoEdits;
  form?: PhotoForm;
  renderSide: number;
  width: number;
  height: number;
  placeholder: string;
  textColor: string;
  isFraming: boolean;
  onFocusChange: (patch: FocusPatch) => void;
  onFocusEnd: () => void;
};

const ImageNode = (props: ImageNodeProps) => {
  const { element, edits, renderSide, width, height, placeholder, textColor, isFraming } = props;
  const { src, fit, cornerRadius, focusX, focusY, zoom } = element;
  const form = useMemo(() => photoFormUtils.normalize(props.form), [props.form]);
  const focus = useMemo(() => imageNodeUtils.getFocus({ focusX, focusY, zoom }), [focusX, focusY, zoom]);
  const isMissing = photoRefUtils.isPhotoRef(src);
  const photoSrc = useBackdropSrc(element, props.palette);
  const loaded = useImageElement(isMissing ? '' : photoSrc);
  const image = usePhotoCanvas(loaded, edits, renderSide);
  const radius = canvasUtils.clampRadius(cornerRadius, width, height);
  const decor = usePhotoDecor({ image, edits, form, fit, focus, cornerRadius: radius, width, height, renderSide });
  const framing = useFramingDrag({
    image,
    width,
    height,
    focus,
    onFocusChange: props.onFocusChange,
    onFocusEnd: props.onFocusEnd,
  });
  const decorNode = decor && (
    <Shape
      name="decor"
      listening={false}
      width={width}
      height={height}
      sceneFunc={(context) => {
        const size = { width: width + decor.padding * 2, height: height + decor.padding * 2 };
        context.drawImage(decor.canvas, -decor.padding, -decor.padding, size.width, size.height);
      }}
    />
  );

  const withFraming = (content: ReactNode) => {
    if (!isFraming || !image) return content;

    const full = imageNodeUtils.getFullRect(image, width, height, focus);
    return (
      <Group onPointerDown={framing.handlePointerDown} onWheel={framing.handleWheel}>
        <Image image={image} {...full} opacity={FRAMING_GHOST_OPACITY} listening={false} />
        {content}
      </Group>
    );
  };

  if (!src) {
    return (
      <EmptyFrameNode
        mask={form.mask}
        width={width}
        height={height}
        radius={radius}
        fill={placeholder}
        textColor={textColor}
      />
    );
  }

  if (isMissing) {
    return (
      <MissingPhotoNode width={width} height={height} radius={radius} placeholder={placeholder} textColor={textColor} />
    );
  }

  if (!image) {
    return <Rect name="content" width={width} height={height} fill={placeholder} cornerRadius={radius} />;
  }

  if (!photoFormUtils.isDefault(form)) {
    return withFraming(
      <>
        {decorNode}
        <Shape
          name="content"
          width={width}
          height={height}
          hitFunc={canvasUtils.drawRectHit}
          sceneFunc={(context, shape) => {
            const options = { image, fit, focus, form, cornerRadius: radius };
            photoFormUtils.draw(context._context, { ...options, width: shape.width(), height: shape.height() });
          }}
        />
      </>,
    );
  }

  if (fit === 'contain') {
    const rect = imageNodeUtils.getContainRect(image, width, height);
    return (
      <Group name="content">
        <Rect width={width} height={height} fill={HIT_FILL} />
        {decorNode}
        <Image
          image={image}
          x={rect.x}
          y={rect.y}
          width={rect.width}
          height={rect.height}
          cornerRadius={canvasUtils.clampRadius(cornerRadius, rect.width, rect.height)}
        />
      </Group>
    );
  }

  return withFraming(
    <>
      {decorNode}
      <Image
        name="content"
        image={image}
        width={width}
        height={height}
        cornerRadius={radius}
        crop={imageNodeUtils.getCoverCrop(image, width, height, focus)}
      />
    </>,
  );
};

export { ImageNode };
