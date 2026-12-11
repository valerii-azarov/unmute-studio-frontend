import { FORMATS } from '../../content/formats';
import { TEMPLATES } from '../../content/templates';
import type { Format, Photo, TemplateId, Values } from '../../content/types';
import type { DesignDocument, DesignElement, ImageElement } from '../types';
import { buildCoverDocument, COVER_TEXT_KEYS } from './coverDocument';
import { buildEventDocument, EVENT_TEXT_KEYS } from './eventDocument';
import { buildQuoteDocument, QUOTE_TEXT_KEYS } from './quoteDocument';
import type { TemplateBuilder, TemplateInput } from './templateTypes';

const TEMPLATE_BUILDERS: Record<TemplateId, TemplateBuilder> = {
  cover: { build: buildCoverDocument, textKeys: COVER_TEXT_KEYS },
  quote: { build: buildQuoteDocument, textKeys: QUOTE_TEXT_KEYS },
  event: { build: buildEventDocument, textKeys: EVENT_TEXT_KEYS },
};

type RebuildMode = 'reset' | 'reformat';

type RebuildInput = {
  current: DesignDocument;
  values: Values;
  format: Format;
  photo: Photo | null;
  mode: RebuildMode;
};

const getDefaultValues = (template: TemplateId): Values => {
  return { ...(TEMPLATES.find((item) => item.id === template) ?? TEMPLATES[0]).defaults };
};

const buildTemplateDocument = (template: TemplateId, input: TemplateInput) => {
  return TEMPLATE_BUILDERS[template].build(input);
};

const getTemplateValues = (current: DesignDocument, values: Values) => {
  const { textKeys } = TEMPLATE_BUILDERS[current.template];
  const nextValues = { ...values };
  current.elements.forEach((element) => {
    const key = textKeys[element.id];
    if (key && element.type === 'text' && element.fromTemplate) nextValues[key] = element.text;
  });
  return nextValues;
};

const keepStyle = (current: DesignElement, rebuilt: DesignElement): DesignElement => {
  const geometry = {
    x: rebuilt.x,
    y: rebuilt.y,
    width: rebuilt.width,
    height: rebuilt.height,
    rotation: rebuilt.rotation,
  };
  if (current.type === 'text' && rebuilt.type === 'text') {
    return { ...current, ...geometry, fontSize: rebuilt.fontSize };
  }
  return { ...current, ...geometry } as DesignElement;
};

const insertMissing = (elements: DesignElement[], built: DesignElement[]) => {
  const result = [...elements];
  built.forEach((element, builtIndex) => {
    if (result.some((item) => item.id === element.id)) return;
    const previousIds = built.slice(0, builtIndex).map((item) => item.id);
    const anchorIndex = result.reduce((found, item, index) => (previousIds.includes(item.id) ? index : found), -1);
    result.splice(anchorIndex + 1, 0, element);
  });
  return result;
};

const moveToNewHeight = (element: DesignElement, heightRatio: number): DesignElement => {
  if (heightRatio === 1) return element;

  const centerY = element.y + element.height / 2;
  return { ...element, y: centerY * heightRatio - element.height / 2 };
};

type MergeInput = {
  element: DesignElement;
  builtById: Map<string, DesignElement>;
  heightRatio: number;
  mode: RebuildMode;
};

const mergeElement = ({ element, builtById, heightRatio, mode }: MergeInput): DesignElement[] => {
  if (!element.fromTemplate) return [moveToNewHeight(element, heightRatio)];

  const rebuilt = builtById.get(element.id);
  if (!rebuilt) return [];

  return [mode === 'reset' ? rebuilt : keepStyle(element, rebuilt)];
};

const rebuildTemplateDocument = ({ current, values, format, photo, mode }: RebuildInput): DesignDocument => {
  const nextValues = mode === 'reset' ? values : getTemplateValues(current, values);
  const built = buildTemplateDocument(current.template, { values: nextValues, format, theme: current.theme, photo });
  const builtById = new Map(built.elements.map((element) => [element.id, element]));
  const heightRatio = FORMATS[format].height / FORMATS[current.format].height;

  const merged = current.elements.flatMap((element) => mergeElement({ element, builtById, heightRatio, mode }));

  const hasTemplate = current.elements.some((element) => element.fromTemplate);
  const elements = mode === 'reset' || !hasTemplate ? insertMissing(merged, built.elements) : merged;

  return {
    ...built,
    background: current.background,
    backgroundPattern: current.backgroundPattern,
    backgroundGradient: current.backgroundGradient,
    paletteId: current.paletteId,
    elements,
    pageCount: current.pageCount,
  };
};

const getDocumentPhoto = (document: DesignDocument): Photo | null => {
  const photo = document.elements.find(
    (element): element is ImageElement => element.type === 'image' && Boolean(element.fromTemplate),
  );
  if (!photo?.src) return null;

  return { url: photo.src, positionY: photo.focusY };
};

export { buildTemplateDocument, getDefaultValues, getDocumentPhoto, getTemplateValues, rebuildTemplateDocument };
