import { Group, Image, Rect } from 'react-konva';
import type { ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { useImageElement } from '../../hooks/useImageElement';
import { MissingPhotoNode } from '../MissingPhotoNode/MissingPhotoNode';
import { canvasUtils, HIT_FILL } from '../canvasUtils';
import { imageNodeUtils } from './utils/imageNodeUtils';

type ImageNodeProps = {
  src: string;
  focusY: number;
  fit: ImageElement['fit'];
  cornerRadius: number;
  width: number;
  height: number;
  placeholder: string;
  textColor: string;
};

const ImageNode = ({ src, focusY, fit, cornerRadius, width, height, placeholder, textColor }: ImageNodeProps) => {
  const isMissing = photoRefUtils.isPhotoRef(src);
  const image = useImageElement(isMissing ? '' : src);
  const radius = canvasUtils.clampRadius(cornerRadius, width, height);

  if (isMissing) {
    return (
      <MissingPhotoNode width={width} height={height} radius={radius} placeholder={placeholder} textColor={textColor} />
    );
  }

  if (!image) {
    return <Rect name="content" width={width} height={height} fill={placeholder} cornerRadius={radius} />;
  }

  if (fit === 'contain') {
    const rect = imageNodeUtils.getContainRect(image, width, height);
    return (
      <Group name="content">
        <Rect width={width} height={height} fill={HIT_FILL} />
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
    <Image
      name="content"
      image={image}
      width={width}
      height={height}
      cornerRadius={radius}
      crop={imageNodeUtils.getCoverCrop(image, width, height, focusY)}
    />
  );
};

export { ImageNode };
