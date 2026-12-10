import { useMemo } from 'react';
import { Group, Image, Rect, Shape } from 'react-konva';
import type { ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { useImageElement } from '../../hooks/useImageElement';
import { usePhotoCanvas } from '../../hooks/usePhotoCanvas';
import { usePhotoDecor } from '../../hooks/usePhotoDecor';
import { photoFormUtils } from '../../photo/photoFormUtils';
import type { PhotoEdits, PhotoForm } from '../../photo/photoTypes';
import { MissingPhotoNode } from '../MissingPhotoNode/MissingPhotoNode';
import { canvasUtils, HIT_FILL } from '../canvasUtils';
import { imageNodeUtils } from './utils/imageNodeUtils';

type ImageNodeProps = {
  src: string;
  focusY: number;
  fit: ImageElement['fit'];
  cornerRadius: number;
  edits?: PhotoEdits;
  form?: PhotoForm;
  renderSide: number;
  width: number;
  height: number;
  placeholder: string;
  textColor: string;
};

const ImageNode = (props: ImageNodeProps) => {
  const { src, focusY, fit, cornerRadius, edits, renderSide, width, height, placeholder, textColor } = props;
  const form = useMemo(() => photoFormUtils.normalize(props.form), [props.form]);
  const isMissing = photoRefUtils.isPhotoRef(src);
  const loaded = useImageElement(isMissing ? '' : src);
  const image = usePhotoCanvas(loaded, edits, renderSide);
  const radius = canvasUtils.clampRadius(cornerRadius, width, height);
  const decor = usePhotoDecor({ image, edits, form, fit, focusY, cornerRadius: radius, width, height, renderSide });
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

  if (isMissing) {
    return (
      <MissingPhotoNode width={width} height={height} radius={radius} placeholder={placeholder} textColor={textColor} />
    );
  }

  if (!image) {
    return <Rect name="content" width={width} height={height} fill={placeholder} cornerRadius={radius} />;
  }

  if (!photoFormUtils.isDefault(form)) {
    return (
      <>
        {decorNode}
        <Shape
          name="content"
          width={width}
          height={height}
          hitFunc={canvasUtils.drawRectHit}
          sceneFunc={(context, shape) => {
            const options = { image, fit, focusY, form, cornerRadius: radius };
            photoFormUtils.draw(context._context, { ...options, width: shape.width(), height: shape.height() });
          }}
        />
      </>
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

  return (
    <>
      {decorNode}
      <Image
        name="content"
        image={image}
        width={width}
        height={height}
        cornerRadius={radius}
        crop={imageNodeUtils.getCoverCrop(image, width, height, focusY)}
      />
    </>
  );
};

export { ImageNode };
