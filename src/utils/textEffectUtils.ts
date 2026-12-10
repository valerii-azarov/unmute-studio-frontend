import type { TextEffect } from '../design/types';

const DEFAULT_STRENGTH = 50;
const STRENGTH_MAX = 100;
const SHADOW_OFFSET_EM = 0.08;
const SHADOW_BLUR_EM = 0.16;
const GLOW_BLUR_EM = 0.35;
const GLOW_PASSES = 2;
const PLATE_PADDING_EM = 0.35;
const ECHO_OFFSET_EM = 0.07;
const ECHO_ALPHAS = [0.25, 0.5];

type TextEffectStyle = {
  kind: TextEffect;
  color: string;
  strength: number;
};

type Box = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type EffectDrawOptions = {
  effect: TextEffectStyle;
  fontSize: number;
  box: Box;
  drawContent: (color?: string) => void;
};

const getFactor = (strength: number) => (strength / STRENGTH_MAX) * 2;

const getDeviceScale = (context: CanvasRenderingContext2D) => {
  const matrix = context.getTransform();
  return Math.hypot(matrix.a, matrix.b);
};

const drawShadowed = (context: CanvasRenderingContext2D, options: EffectDrawOptions, isGlow: boolean) => {
  const { effect, fontSize, drawContent } = options;
  const factor = getFactor(effect.strength);
  const scale = getDeviceScale(context);
  const offset = isGlow ? 0 : SHADOW_OFFSET_EM * fontSize * factor * scale;
  const blur = (isGlow ? GLOW_BLUR_EM : SHADOW_BLUR_EM) * fontSize * factor * scale;
  const passes = isGlow ? GLOW_PASSES : 1;

  context.save();
  context.shadowColor = effect.color;
  context.shadowBlur = blur;
  context.shadowOffsetX = offset;
  context.shadowOffsetY = offset;
  for (let pass = 0; pass < passes; pass += 1) drawContent();
  context.restore();
  drawContent();
};

const drawPlate = (context: CanvasRenderingContext2D, { effect, fontSize, box, drawContent }: EffectDrawOptions) => {
  const padding = PLATE_PADDING_EM * fontSize * getFactor(effect.strength);
  context.save();
  context.fillStyle = effect.color;
  context.fillRect(box.x - padding, box.y - padding, box.width + padding * 2, box.height + padding * 2);
  context.restore();
  drawContent();
};

const drawEcho = (context: CanvasRenderingContext2D, { effect, fontSize, drawContent }: EffectDrawOptions) => {
  const step = ECHO_OFFSET_EM * fontSize * getFactor(effect.strength);
  ECHO_ALPHAS.forEach((alpha, index) => {
    const distance = step * (ECHO_ALPHAS.length - index);
    context.save();
    context.globalAlpha *= alpha;
    context.translate(distance, distance);
    drawContent(effect.color);
    context.restore();
  });
  drawContent();
};

const drawWithEffect = (context: CanvasRenderingContext2D, options: EffectDrawOptions) => {
  switch (options.effect.kind) {
    case 'shadow':
      return drawShadowed(context, options, false);
    case 'glow':
      return drawShadowed(context, options, true);
    case 'plate':
      return drawPlate(context, options);
    case 'echo':
      return drawEcho(context, options);
  }
};

const textEffectUtils = {
  DEFAULT_STRENGTH,
  drawWithEffect,
};

export { textEffectUtils, type TextEffectStyle };
