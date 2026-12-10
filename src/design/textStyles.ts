import type { ColorToken, TextEffect, TextElement } from './types';

type TextPreset = 'heading' | 'subheading' | 'eyebrow' | 'body' | 'caption' | 'script';

type TextPresetStyle = Pick<
  TextElement,
  'font' | 'fontSize' | 'fontWeight' | 'align' | 'color' | 'lineHeight' | 'letterSpacing' | 'uppercase' | 'marker'
>;

type CopiedTextStyle = Partial<Omit<TextElement, 'id' | 'type' | 'text' | 'x' | 'y' | 'width' | 'height' | 'rotation'>>;

const TEXT_PRESET_ORDER: TextPreset[] = ['heading', 'subheading', 'eyebrow', 'body', 'caption', 'script'];

const TEXT_PRESETS: Record<TextPreset, TextPresetStyle> = {
  heading: {
    font: 'display',
    fontSize: 120,
    fontWeight: 800,
    align: 'left',
    color: 'fg',
    lineHeight: 0.98,
    letterSpacing: -0.045,
    uppercase: false,
    marker: false,
  },
  subheading: {
    font: 'display',
    fontSize: 56,
    fontWeight: 600,
    align: 'left',
    color: 'fg',
    lineHeight: 1.05,
    letterSpacing: -0.03,
    uppercase: false,
    marker: false,
  },
  eyebrow: {
    font: 'body',
    fontSize: 22,
    fontWeight: 700,
    align: 'left',
    color: 'fg-2',
    lineHeight: 1.2,
    letterSpacing: 0.14,
    uppercase: true,
    marker: true,
  },
  body: {
    font: 'body',
    fontSize: 34,
    fontWeight: 500,
    align: 'left',
    color: 'fg-2',
    lineHeight: 1.38,
    letterSpacing: 0,
    uppercase: false,
    marker: false,
  },
  caption: {
    font: 'body',
    fontSize: 24,
    fontWeight: 500,
    align: 'left',
    color: 'fg-3',
    lineHeight: 1.4,
    letterSpacing: 0.02,
    uppercase: false,
    marker: false,
  },
  script: {
    font: 'script',
    fontSize: 80,
    fontWeight: 400,
    align: 'left',
    color: 'fg',
    lineHeight: 1.1,
    letterSpacing: 0,
    uppercase: false,
    marker: false,
  },
};

const TEXT_PRESET_WIDTHS: Record<TextPreset, number> = {
  heading: 920,
  subheading: 820,
  eyebrow: 600,
  body: 700,
  caption: 600,
  script: 600,
};

const DEFAULT_EFFECT_COLORS: Record<TextEffect, ColorToken> = {
  shadow: 'bg',
  plate: 'lime',
  glow: 'lime',
  echo: 'lime',
};

const copyStyle = (element: TextElement): CopiedTextStyle => ({
  font: element.font,
  fontSize: element.fontSize,
  fontWeight: element.fontWeight,
  align: element.align,
  color: element.color,
  lineHeight: element.lineHeight,
  letterSpacing: element.letterSpacing,
  uppercase: element.uppercase ?? false,
  marker: element.marker ?? false,
  outline: element.outline ?? false,
  effect: element.effect,
  effectColor: element.effectColor,
  effectStrength: element.effectStrength,
  list: element.list,
});

const textStyles = {
  TEXT_PRESET_ORDER,
  TEXT_PRESETS,
  TEXT_PRESET_WIDTHS,
  DEFAULT_EFFECT_COLORS,
  copyStyle,
};

export { textStyles, type CopiedTextStyle, type TextPreset };
