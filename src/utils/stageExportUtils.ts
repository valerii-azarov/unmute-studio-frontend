import Konva from 'konva';
import type { DesignDocument } from '../design/types';
import { PAGE_NODE_NAME, pageUtils } from '../design/pageUtils';
import { exportUtils, type ExportOptions, type Size } from './exportUtils';
import { fontUtils } from './fontUtils';
import { pdfUtils } from './pdfUtils';

const PREVIEW_WIDTH = 300;
const PREVIEW_MAX_CHARS = 50 * 1024;
const PREVIEW_QUALITIES = [0.7, 0.5, 0.35];
const THUMBNAIL_WIDTH = 160;
const FIRST_PAGE = 0;
const THUMBNAIL_QUALITY = 0.6;
const JPEG_QUALITY = 0.92;
const PNG_EXTENSION = /\.png$/;
const PAGE_NUMBER_LENGTH = 2;
const NO_CLIP = { clipX: undefined, clipY: undefined, clipWidth: undefined, clipHeight: undefined };
const EXPORT_HIDDEN = '.missingPhoto, .frameHint';
const EXPORT_HIDDEN_TRANSPARENT = `${EXPORT_HIDDEN}, .background`;

type ExportKind = 'png' | 'transparent' | 'jpg' | 'pdf';

type FileFormat = {
  extension: string;
  mimeType: string;
  quality?: number;
};

type ExportPages = {
  indexes: number[];
  isNumbered: boolean;
  kind: ExportKind;
  pixelRatio: number;
};

type ExportStageOptions = Size & {
  pages: number[];
  isTransparent?: boolean;
  pixelRatio?: number;
};

type ExportStageRun<T> = (exportStage: Konva.Stage, showPage: (index: number) => void) => T;

const PNG_FORMAT: FileFormat = { extension: 'png', mimeType: 'image/png' };
const JPEG_FORMAT: FileFormat = { extension: 'jpg', mimeType: 'image/jpeg', quality: JPEG_QUALITY };

const FILE_FORMATS: Record<Exclude<ExportKind, 'pdf'>, FileFormat> = {
  png: PNG_FORMAT,
  transparent: PNG_FORMAT,
  jpg: JPEG_FORMAT,
};

const waitForStageImages = async (stage: Konva.Stage) => {
  const nodes = stage.find<Konva.Image>('Image');
  await Promise.all(
    nodes.map((node) => {
      const image = node.image();
      return image instanceof HTMLImageElement ? image.decode().catch(() => undefined) : undefined;
    }),
  );
};

const canvasToBlob = (canvas: HTMLCanvasElement, { mimeType, quality }: FileFormat) => {
  return new Promise<Blob>((resolve, reject) => {
    const handleBlob = (blob: Blob | null) => (blob ? resolve(blob) : reject(new Error('Canvas export failed')));
    canvas.toBlob(handleBlob, mimeType, quality);
  });
};

const isOnPages = (node: Konva.Node, pages: number[]) => {
  return !node.hasName(PAGE_NODE_NAME) || pages.some((index) => node.hasName(pageUtils.getPageNodeName(index)));
};

const cloneLayer = (layer: Konva.Layer, pages: number[]) => {
  const copy = new Konva.Layer({ ...layer.getAttrs(), ...NO_CLIP });
  layer
    .getChildren()
    .filter((child) => isOnPages(child, pages))
    .forEach((child) => copy.add(child.clone()));
  return copy;
};

const withExportStage = <T>(stage: Konva.Stage, options: ExportStageOptions, run: ExportStageRun<T>) => {
  const { width, height, pages, isTransparent = false } = options;
  const container = document.createElement('div');
  const exportStage = new Konva.Stage({ container, width, height });
  const showPage = (index: number) => {
    exportStage.getLayers().forEach((layer) => layer.x(-index * width));
    exportStage
      .find(`.${PAGE_NODE_NAME}`)
      .forEach((node) => node.visible(node.hasName(pageUtils.getPageNodeName(index))));
  };
  try {
    stage
      .getLayers()
      .filter((layer) => !layer.hasName('ui'))
      .forEach((layer) => exportStage.add(cloneLayer(layer, pages)));
    exportStage.find(isTransparent ? EXPORT_HIDDEN_TRANSPARENT : EXPORT_HIDDEN).forEach((node) => node.destroy());
    return run(exportStage, showPage);
  } finally {
    exportStage.destroy();
  }
};

const renderPageCanvases = async (stage: Konva.Stage, options: ExportStageOptions) => {
  await fontUtils.loadFonts();
  await waitForStageImages(stage);
  const { width, height, pixelRatio = 1 } = options;
  return withExportStage(stage, options, (exportStage, showPage) => {
    return options.pages.map((index) => {
      showPage(index);
      return exportStage.toCanvas({ x: 0, y: 0, width, height, pixelRatio });
    });
  });
};

const renderPreview = (stage: Konva.Stage, size: Size) => {
  return withExportStage(stage, { ...size, pages: [FIRST_PAGE] }, (exportStage, showPage) => {
    showPage(FIRST_PAGE);
    for (const quality of PREVIEW_QUALITIES) {
      const url = exportStage.toDataURL({
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
        pixelRatio: PREVIEW_WIDTH / size.width,
        mimeType: 'image/jpeg',
        quality,
      });
      if (url.startsWith('data:image/jpeg') && url.length <= PREVIEW_MAX_CHARS) return url;
    }
    return null;
  });
};

const renderThumbnails = (stage: Konva.Stage, size: Size, indexes: number[], width = THUMBNAIL_WIDTH) => {
  return withExportStage(stage, { ...size, pages: indexes }, (exportStage, showPage) => {
    return indexes.map((index) => {
      showPage(index);
      return exportStage.toDataURL({
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
        pixelRatio: width / size.width,
        mimeType: 'image/jpeg',
        quality: THUMBNAIL_QUALITY,
      });
    });
  });
};

const getPageParts = (stage: Konva.Stage, document: DesignDocument, index: number): unknown[] => {
  const elements = document.elements.filter((element) => pageUtils.isOnPage(element, index, document));
  const pageNodes = stage.find(`.${pageUtils.getPageNodeName(index)}`);
  const images = pageNodes.flatMap((node) => (node instanceof Konva.Container ? node.find<Konva.Image>('Image') : []));
  const sources = images.map((node) => node.image());
  return [
    document.format,
    document.theme,
    document.paletteId,
    document.background,
    document.backgroundPattern,
    document.backgroundGradient,
    ...elements,
    ...sources,
  ];
};

const isSameParts = (parts: unknown[], previous: unknown[] | undefined) => {
  return previous?.length === parts.length && parts.every((part, index) => part === previous[index]);
};

const withExtension = (filename: string, extension: string) => filename.replace(PNG_EXTENSION, `.${extension}`);

const getPageFilename = (filename: string, index: number, extension: string) => {
  const number = String(index + 1).padStart(PAGE_NUMBER_LENGTH, '0');
  return filename.replace(PNG_EXTENSION, `-${number}.${extension}`);
};

const createPdfFile = async (canvases: HTMLCanvasElement[], filename: string, pixelRatio: number) => {
  const pages = await Promise.all(
    canvases.map(async (canvas) => {
      const jpeg = new Uint8Array(await (await canvasToBlob(canvas, JPEG_FORMAT)).arrayBuffer());
      return { jpeg, width: canvas.width, height: canvas.height, pixelRatio };
    }),
  );
  return new File([pdfUtils.createPdf(pages)], withExtension(filename, 'pdf'), { type: 'application/pdf' });
};

const createImageFiles = async (canvases: HTMLCanvasElement[], options: ExportOptions, pages: ExportPages) => {
  const format = pages.kind === 'pdf' ? JPEG_FORMAT : FILE_FORMATS[pages.kind];
  const blobs = await Promise.all(canvases.map((canvas) => canvasToBlob(canvas, format)));
  return blobs.map((blob, position) => {
    const index = pages.indexes[position];
    const name = pages.isNumbered
      ? getPageFilename(options.filename, index, format.extension)
      : withExtension(options.filename, format.extension);
    return new File([blob], name, { type: format.mimeType });
  });
};

const exportPages = async (stage: Konva.Stage, options: ExportOptions, pages: ExportPages) => {
  const isTransparent = pages.kind === 'transparent';
  const { pixelRatio } = pages;
  const canvases = await renderPageCanvases(stage, { ...options, pages: pages.indexes, isTransparent, pixelRatio });
  const files =
    pages.kind === 'pdf'
      ? [await createPdfFile(canvases, options.filename, pixelRatio)]
      : await createImageFiles(canvases, options, pages);
  await exportUtils.saveFiles(files, withExtension(options.filename, 'zip'));
};

const stageExportUtils = {
  renderPreview,
  renderThumbnails,
  getPageParts,
  isSameParts,
  exportPages,
};

export { stageExportUtils, type ExportKind };
