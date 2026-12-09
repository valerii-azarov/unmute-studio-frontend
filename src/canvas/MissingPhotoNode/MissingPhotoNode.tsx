import { Group, Rect, Text } from 'react-konva';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';

const MISSING_FONT_RATIO = 0.08;
const MISSING_FONT_MIN = 26;
const MISSING_FONT_MAX = 48;
const MISSING_STROKE_WIDTH = 2;
const MISSING_DASH = [12, 10];
const MISSING_FONT_WEIGHT = '500';
const MISSING_LINE_HEIGHT = 1.35;

type MissingPhotoNodeProps = {
  width: number;
  height: number;
  radius: number;
  placeholder: string;
  textColor: string;
};

const MissingPhotoNode = ({ width, height, radius, placeholder, textColor }: MissingPhotoNodeProps) => {
  const fontSize = Math.min(MISSING_FONT_MAX, Math.max(MISSING_FONT_MIN, Math.min(width, height) * MISSING_FONT_RATIO));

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
};

export { MissingPhotoNode };
