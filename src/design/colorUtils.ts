import type { ColorToken, DesignDocument, DesignElement } from './types';

const TOKEN_ORDER: ColorToken[] = ['bg', 'fg', 'fg-2', 'fg-3', 'line', 'lime', 'on-lime', 'outline', 'wave'];

type ColorSwap = {
  from: ColorToken;
  to: ColorToken;
};

const getElementColors = (element: DesignElement): (ColorToken | null | undefined)[] => {
  switch (element.type) {
    case 'text':
      return [element.color, element.effectColor];
    case 'shape':
      return [element.fill, element.stroke];
    case 'brand':
      return [element.color];
    case 'qr':
      return [element.color, element.background];
    case 'table':
      return [element.color, element.lineColor];
    case 'sticker':
      return [element.color, element.textColor];
    case 'icon':
      return [element.color];
    case 'image':
      return [];
  }
};

const getUsedTokens = (document: DesignDocument) => {
  const used = new Set<ColorToken | null | undefined>([
    document.background,
    document.backgroundPattern?.color,
    document.backgroundGradient?.to,
  ]);
  document.elements.forEach((element) => getElementColors(element).forEach((token) => used.add(token)));
  return TOKEN_ORDER.filter((token) => used.has(token));
};

const recolorElement = (element: DesignElement, { from, to }: ColorSwap): DesignElement => {
  const swap = <T extends ColorToken | null | undefined>(token: T) => (token === from ? to : token);
  switch (element.type) {
    case 'text':
      return { ...element, color: swap(element.color), effectColor: swap(element.effectColor) };
    case 'shape':
      return { ...element, fill: swap(element.fill), stroke: swap(element.stroke) };
    case 'brand':
      return { ...element, color: swap(element.color) };
    case 'qr':
      return { ...element, color: swap(element.color), background: swap(element.background) };
    case 'table':
      return { ...element, color: swap(element.color), lineColor: swap(element.lineColor) };
    case 'sticker':
      return { ...element, color: swap(element.color), textColor: swap(element.textColor) };
    case 'icon':
      return { ...element, color: swap(element.color) };
    case 'image':
      return element;
  }
};

const replaceColor = (document: DesignDocument, colors: ColorSwap): DesignDocument => {
  if (colors.from === colors.to) return document;

  const background = document.background === colors.from ? colors.to : document.background;
  const pattern = document.backgroundPattern;
  const backgroundPattern = pattern?.color === colors.from ? { ...pattern, color: colors.to } : pattern;
  const gradient = document.backgroundGradient;
  const backgroundGradient = gradient?.to === colors.from ? { ...gradient, to: colors.to } : gradient;
  return {
    ...document,
    background,
    backgroundPattern,
    backgroundGradient,
    elements: document.elements.map((element) => recolorElement(element, colors)),
  };
};

const colorUtils = {
  getUsedTokens,
  replaceColor,
};

export { colorUtils, type ColorSwap };
