import { Group, Image, Rect, Text } from 'react-konva';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import type { ImageElement } from '../../design/types';
import { useImageElement } from '../../hooks/useImageElement';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { canvasUtils, HIT_FILL } from '../canvasUtils';
import { imageNodeUtils } from './utils/imageNodeUtils';

const MISSING_FONT_RATIO = 0.08;
const MISSING_FONT_MIN = 26;
const MISSING_FONT_MAX = 48;
const MISSING_STROKE_WIDTH = 2;
const MISSING_DASH = [12, 10];
const MISSING_FONT_WEIGHT = '500';
const MISSING_LINE_HEIGHT = 1.35;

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
    const fontSize = Math.min(
      MISSING_FONT_MAX,
      Math.max(MISSING_FONT_MIN, Math.min(width, height) * MISSING_FONT_RATIO),
    );
    return (
      <Group name="content missingPhoto">
        <Rect
          width={width}
          height={height}
          fill={placeholder}
          stroke={textColor}
          strokeWidth={MISSING_STROKE_WIDTH}
          strokeScaleEnabled={false}
          dash={MISSING_DASH}
          cornerRadius={radius}
        />
        <Text
          width={width}
          height={height}
          padding={fontSize}
          text={ui.freeMode.missingPhoto.canvas}
          fontFamily={designTokens.FONT_FAMILIES.body}
          fontStyle={MISSING_FONT_WEIGHT}
          fontSize={fontSize}
          lineHeight={MISSING_LINE_HEIGHT}
          fill={textColor}
          align="center"
          verticalAlign="middle"
        />
      </Group>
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
