import type Konva from 'konva';
import { Group, Shape, Text } from 'react-konva';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { photoFormUtils } from '../../photo/photoFormUtils';
import type { MaskId } from '../../photo/photoTypes';
import { canvasUtils } from '../canvasUtils';

const HINT_FONT_RATIO = 0.075;
const HINT_FONT_MIN = 18;
const HINT_FONT_MAX = 40;
const HINT_FONT_WEIGHT = '500';
const ICON_RATIO = 1.6;
const ICON_GAP_RATIO = 0.5;
const ICON_STROKE_RATIO = 0.08;

type EmptyFrameNodeProps = {
  mask: MaskId;
  width: number;
  height: number;
  radius: number;
  fill: string;
  textColor: string;
};

const drawIcon = (context: CanvasRenderingContext2D, centerX: number, centerY: number, size: number) => {
  const half = size / 2;
  context.lineWidth = size * ICON_STROKE_RATIO;
  context.lineJoin = 'round';
  context.lineCap = 'round';
  context.beginPath();
  context.roundRect(centerX - half, centerY - half * 0.75, size, size * 0.75, size * 0.12);
  context.moveTo(centerX - half * 0.7, centerY + half * 0.45);
  context.lineTo(centerX - half * 0.15, centerY - half * 0.1);
  context.lineTo(centerX + half * 0.2, centerY + half * 0.2);
  context.lineTo(centerX + half * 0.45, centerY);
  context.lineTo(centerX + half * 0.75, centerY + half * 0.35);
  context.stroke();
  context.beginPath();
  context.arc(centerX + half * 0.4, centerY - half * 0.35, size * 0.08, 0, Math.PI * 2);
  context.stroke();
};

const EmptyFrameNode = ({ mask, width, height, radius, fill, textColor }: EmptyFrameNodeProps) => {
  const fontSize = Math.min(HINT_FONT_MAX, Math.max(HINT_FONT_MIN, Math.min(width, height) * HINT_FONT_RATIO));
  const iconSize = fontSize * ICON_RATIO;
  const blockHeight = iconSize + fontSize * ICON_GAP_RATIO + fontSize;
  const top = (height - blockHeight) / 2;

  const drawFrame = (context: Konva.Context) => {
    const canvas = context._context;
    canvas.fillStyle = fill;
    canvas.fill(photoFormUtils.createMaskPath(mask, { x: 0, y: 0, width, height }, radius));
  };

  const drawHintIcon = (context: Konva.Context) => {
    const canvas = context._context;
    canvas.strokeStyle = textColor;
    drawIcon(canvas, width / 2, top + iconSize / 2, iconSize);
  };

  return (
    <Group name="content">
      <Shape width={width} height={height} sceneFunc={drawFrame} hitFunc={canvasUtils.drawRectHit} fill={fill} />
      <Group name="frameHint" listening={false}>
        <Shape sceneFunc={drawHintIcon} />
        <Text
          y={top + iconSize + fontSize * ICON_GAP_RATIO}
          width={width}
          text={ui.freeMode.frames.hint}
          fontFamily={designTokens.FONT_FAMILIES.body}
          fontStyle={HINT_FONT_WEIGHT}
          fontSize={fontSize}
          fill={textColor}
          align="center"
        />
      </Group>
    </Group>
  );
};

export { EmptyFrameNode };
