import { getFontEmbedCSS, toPng } from 'html-to-image';
import { layoutConfig } from '../config/layoutConfig';
import { fontUtils } from './fontUtils';

const REVOKE_URL_DELAY_MS = 10_000;

type Size = {
  width: number;
  height: number;
};

type ExportOptions = Size & {
  filename: string;
};

const fontCssCache = new Map<string, Promise<string>>();

const getUsedFontsKey = (node: HTMLElement) => {
  const families = new Set<string>([getComputedStyle(node).fontFamily]);
  node.querySelectorAll<HTMLElement>('*').forEach((element) => {
    families.add(getComputedStyle(element).fontFamily);
  });
  return [...families].sort().join('|');
};

const getFontCss = (node: HTMLElement) => {
  const key = getUsedFontsKey(node);
  const cached = fontCssCache.get(key);
  if (cached) return cached;

  const css = getFontEmbedCSS(node);
  css.catch(() => fontCssCache.delete(key));
  fontCssCache.set(key, css);
  return css;
};

const waitForImages = async (node: HTMLElement) => {
  const images = [...node.querySelectorAll('img')];
  await Promise.all(
    images.map((image) => {
      return image.decode().catch(() => undefined);
    }),
  );
};

const renderPng = async (node: HTMLElement, { width, height }: Size) => {
  await fontUtils.loadFonts();
  await waitForImages(node);

  const options = {
    width,
    height,
    canvasWidth: width,
    canvasHeight: height,
    pixelRatio: 1,
    cacheBust: false,
    fontEmbedCSS: await getFontCss(node),
  };

  await toPng(node, options);
  const dataUrl = await toPng(node, options);
  const response = await fetch(dataUrl);
  return response.blob();
};

const isTouchDevice = () => {
  return window.matchMedia(layoutConfig.coarsePointerQuery).matches;
};

const shareFile = async (file: File) => {
  if (!isTouchDevice() || !navigator.canShare?.({ files: [file] })) return false;

  try {
    await navigator.share({ files: [file] });
    return true;
  } catch (error) {
    return error instanceof DOMException && error.name === 'AbortError';
  }
};

const downloadBlob = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), REVOKE_URL_DELAY_MS);
};

const saveBlob = async (blob: Blob, filename: string) => {
  const file = new File([blob], filename, { type: blob.type || 'image/png' });
  const isShared = await shareFile(file);
  if (!isShared) downloadBlob(blob, filename);
};

const exportPng = async (node: HTMLElement, { width, height, filename }: ExportOptions) => {
  const blob = await renderPng(node, { width, height });
  await saveBlob(blob, filename);
};

const exportUtils = {
  exportPng,
  saveBlob,
};

export { exportUtils, type ExportOptions, type Size };
