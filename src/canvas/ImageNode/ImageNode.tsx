import { Image, Rect } from 'react-konva';
import { useImageElement } from '../../hooks/useImageElement';
import { imageNodeUtils } from './utils/imageNodeUtils';

type ImageNodeProps = {
  src: string;
  focusY: number;
  width: number;
  height: number;
  placeholder: string;
};

const ImageNode = ({ src, focusY, width, height, placeholder }: ImageNodeProps) => {
  const image = useImageElement(src);

  if (!image) return <Rect name="content" width={width} height={height} fill={placeholder} />;

  return (
    <Image
      name="content"
      image={image}
      width={width}
      height={height}
      crop={imageNodeUtils.getCoverCrop(image, width, height, focusY)}
    />
  );
};

export { ImageNode };
