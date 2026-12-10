import { storageUtils } from '../utils/storageUtils';
import { photoEditUtils } from './photoEditUtils';
import { FILTERS } from './photoFilters';
import { CURVE_CHANNELS, DEFAULT_EDITS, DUOTONES, EFFECT_COLOR_IDS } from './photoPresets';
import type { PhotoEdits, PhotoStyle, SavedStyle } from './photoTypes';

type SharedStyle = Pick<SavedStyle, 'name' | 'style'>;

const STORAGE_PREFIX = 'unmute-studio:';
const COPIED_KEY = `${STORAGE_PREFIX}photo-style:copied`;
const CODE_PREFIX = 'UNMUTE-STYLE:';
const CODE_VERSION = 1;
const MAX_NAME_LENGTH = 40;
const MIN_CURVE_POINTS = 2;

const getStylesKey = (uid: string) => `${STORAGE_PREFIX}${uid}:photo-styles`;

const isRecord = (value: unknown): value is Record<string, unknown> => {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
};

const isNumberTree = (value: unknown): boolean => {
  if (typeof value === 'number') return Number.isFinite(value);
  if (Array.isArray(value)) return value.every(isNumberTree);
  return isRecord(value) && Object.values(value).every(isNumberTree);
};

const isFilterValid = (filter: unknown) => {
  if (filter === null || filter === undefined) return true;
  if (!isRecord(filter) || typeof filter.strength !== 'number') return false;

  return FILTERS.some(({ id }) => id === filter.id);
};

const isEffectsValid = (effects: unknown) => {
  if (effects === undefined) return true;
  if (!isRecord(effects)) return false;

  const { duotone, overlayColor, ...amounts } = effects;
  const isDuotoneValid = duotone === null || duotone === undefined || DUOTONES.some(({ id }) => id === duotone);
  const isOverlayValid =
    overlayColor === null || overlayColor === undefined || EFFECT_COLOR_IDS.some((id) => id === overlayColor);
  return isDuotoneValid && isOverlayValid && isNumberTree(amounts);
};

const hasValidCurves = (style: PhotoStyle) => {
  return CURVE_CHANNELS.every((channel) => {
    const points = style.curves[channel];
    return (
      points.length >= MIN_CURVE_POINTS && points.every((point) => isRecord(point) && 'x' in point && 'y' in point)
    );
  });
};

const sanitize = (value: unknown): PhotoStyle | null => {
  if (!isRecord(value)) return null;

  const { filter, effects, ...rest } = value;
  if (!isFilterValid(filter) || !isEffectsValid(effects) || !isNumberTree(rest)) return null;

  const style = photoEditUtils.getStyle(photoEditUtils.normalize(value as Partial<PhotoEdits>));
  return hasValidCurves(style) ? style : null;
};

const sanitizeName = (name: unknown) => (typeof name === 'string' ? name.trim().slice(0, MAX_NAME_LENGTH) : '');

const toBase64 = (text: string) => {
  const bytes = new TextEncoder().encode(text);
  return btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));
};

const fromBase64 = (code: string) => {
  return new TextDecoder().decode(Uint8Array.from(atob(code), (symbol) => symbol.charCodeAt(0)));
};

const getChangedParts = (style: PhotoStyle) => {
  const defaults = photoEditUtils.getStyle(DEFAULT_EDITS);
  return Object.fromEntries(
    Object.entries(style).filter(([key, value]) => {
      return JSON.stringify(value) !== JSON.stringify(defaults[key as keyof PhotoStyle]);
    }),
  );
};

const encode = ({ name, style }: SharedStyle) => {
  const payload = { version: CODE_VERSION, name, style: getChangedParts(style) };
  return `${CODE_PREFIX}${toBase64(JSON.stringify(payload))}`;
};

const decode = (code: string): SharedStyle | null => {
  const compact = code.replace(/\s+/g, '');
  if (!compact.startsWith(CODE_PREFIX)) return null;

  try {
    const parsed: unknown = JSON.parse(fromBase64(compact.slice(CODE_PREFIX.length)));
    if (!isRecord(parsed)) return null;

    const style = sanitize(parsed.style);
    const name = sanitizeName(parsed.name);
    return style && name ? { name, style } : null;
  } catch {
    return null;
  }
};

const readStyles = (uid: string): SavedStyle[] => {
  const stored = storageUtils.readJson(localStorage, getStylesKey(uid));
  if (!Array.isArray(stored)) return [];

  return stored.flatMap((entry) => {
    if (!isRecord(entry) || typeof entry.id !== 'string') return [];

    const style = sanitize(entry.style);
    const name = sanitizeName(entry.name);
    return style && name ? [{ id: entry.id, name, style }] : [];
  });
};

const writeStyles = (uid: string, styles: SavedStyle[]) => {
  storageUtils.writeItem(localStorage, getStylesKey(uid), JSON.stringify(styles));
};

const readCopied = () => sanitize(storageUtils.readJson(localStorage, COPIED_KEY));

const writeCopied = (style: PhotoStyle) => storageUtils.writeItem(localStorage, COPIED_KEY, JSON.stringify(style));

const photoStyleUtils = {
  MAX_NAME_LENGTH,
  sanitizeName,
  encode,
  decode,
  readStyles,
  writeStyles,
  readCopied,
  writeCopied,
};

export { photoStyleUtils };
