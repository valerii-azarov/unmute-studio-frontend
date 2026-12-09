import type { Format, TemplateId } from '../content/types';
import type { DesignDocument, DesignElement } from '../design/types';
import { storageUtils } from '../utils/storageUtils';
import { imageDatabaseUtils } from './imageDatabaseUtils';

const STORAGE_PREFIX = 'unmute-studio:free:';
const VERSION = 1;
const IMAGE_PREFIX = 'idb:';

type LegacyDesign = {
  version: number;
  savedAt: number;
  document: DesignDocument;
};

const getKey = (template: TemplateId, format: Format) => `${STORAGE_PREFIX}${template}:${format}`;

const getImagePrefixes = (template: TemplateId, format: Format) => {
  const prefixes = [`${template}:${format}:`];
  return template === 'cover' ? [...prefixes, `${format}:`] : prefixes;
};

const isLegacyDesign = (value: unknown, template: TemplateId, format: Format): value is LegacyDesign => {
  if (!value || typeof value !== 'object') return false;

  const stored = value as Partial<LegacyDesign>;
  return (
    stored.version === VERSION &&
    (stored.document?.template ?? 'cover') === template &&
    stored.document?.format === format &&
    Array.isArray(stored.document?.elements)
  );
};

const restoreElement = async (element: DesignElement): Promise<DesignElement> => {
  if (element.type !== 'image' || !element.src.startsWith(IMAGE_PREFIX)) return element;
  const blob = await imageDatabaseUtils.readBlob(element.src.slice(IMAGE_PREFIX.length));
  return { ...element, src: blob ? URL.createObjectURL(blob) : '' };
};

const load = async (template: TemplateId, format: Format): Promise<DesignDocument | null> => {
  const parsed = storageUtils.readJson(localStorage, getKey(template, format));
  if (!isLegacyDesign(parsed, template, format)) return null;

  try {
    const elements = await Promise.all(parsed.document.elements.map(restoreElement));
    return { ...parsed.document, template, elements };
  } catch {
    return null;
  }
};

const clear = async (template: TemplateId, format: Format) => {
  try {
    localStorage.removeItem(getKey(template, format));
    await imageDatabaseUtils.deleteKeys(await imageDatabaseUtils.listKeys(getImagePrefixes(template, format)));
  } catch {
    return;
  }
};

const legacyDesignUtils = {
  load,
  clear,
};

export { legacyDesignUtils };
