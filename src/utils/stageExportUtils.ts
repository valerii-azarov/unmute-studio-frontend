import Konva from 'konva';
import { exportUtils, type ExportOptions, type Size } from './exportUtils';
import { fontUtils } from './fontUtils';

const waitForStageImages = async (stage: Konva.Stage) => {
  const nodes = stage.find<Konva.Image>('Image');
  await Promise.all(
    nodes.map((node) => {
      const image = node.image();
      return image instanceof HTMLImageElement ? image.decode().catch(() => undefined) : undefined;
    }),
  );
};

const canvasToBlob = (canvas: HTMLCanvasElement) => {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))), 'image/png');
  });
};

const PREVIEW_WIDTH = 300;
const PREVIEW_MAX_CHARS = 50 * 1024;
const PREVIEW_QUALITIES = [0.7, 0.5, 0.35];
const THUMBNAIL_WIDTH = 160;
const THUMBNAIL_QUALITY = 0.6;
const PNG_EXTENSION = /\.png$/;
const PAGE_NUMBER_LENGTH = 2;

type ExportPages = {
  indexes: number[];
  isNumbered: boolean;
};

type ExportStageRun<T> = (exportStage: Konva.Stage, showPage: (index: number) => void) => T;

const withExportStage = <T>(stage: Konva.Stage, { width, height }: Size, run: ExportStageRun<T>) => {
  const container = document.createElement('div');
  const exportStage = new Konva.Stage({ container, width, height });
  const showPage = (index: number) => exportStage.getLayers().forEach((layer) => layer.x(-index * width));
  try {
    stage
      .getLayers()
      .filter((layer) => !layer.hasName('ui'))
      .forEach((layer) => exportStage.add(layer.clone()));
    exportStage.find('.missingPhoto, .frameHint').forEach((node) => node.destroy());
    return run(exportStage, showPage);
  } finally {
    exportStage.destroy();
  }
};

const renderPagePngs = async (stage: Konva.Stage, size: Size, indexes: number[]) => {
  await fontUtils.loadFonts();
  await waitForStageImages(stage);
  const canvases = withExportStage(stage, size, (exportStage, showPage) => {
    return indexes.map((index) => {
      showPage(index);
      return exportStage.toCanvas({ x: 0, y: 0, width: size.width, height: size.height, pixelRatio: 1 });
    });
  });
  return Promise.all(canvases.map(canvasToBlob));
};

const renderPreview = (stage: Konva.Stage, size: Size) => {
  return withExportStage(stage, size, (exportStage, showPage) => {
    showPage(0);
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

const renderThumbnails = (stage: Konva.Stage, size: Size, pageCount: number) => {
  return withExportStage(stage, size, (exportStage, showPage) => {
    return Array.from({ length: pageCount }, (_, index) => {
      showPage(index);
      return exportStage.toDataURL({
        x: 0,
        y: 0,
        width: size.width,
        height: size.height,
        pixelRatio: THUMBNAIL_WIDTH / size.width,
        mimeType: 'image/jpeg',
        quality: THUMBNAIL_QUALITY,
      });
    });
  });
};

const getPageFilename = (filename: string, index: number) => {
  const number = String(index + 1).padStart(PAGE_NUMBER_LENGTH, '0');
  return filename.replace(PNG_EXTENSION, `-${number}.png`);
};

const exportPages = async (stage: Konva.Stage, options: ExportOptions, { indexes, isNumbered }: ExportPages) => {
  const blobs = await renderPagePngs(stage, options, indexes);
  const files = blobs.map((blob, position) => {
    const name = isNumbered ? getPageFilename(options.filename, indexes[position]) : options.filename;
    return new File([blob], name, { type: 'image/png' });
  });
  await exportUtils.saveFiles(files, options.filename.replace(PNG_EXTENSION, '.zip'));
};

const stageExportUtils = {
  renderPreview,
  renderThumbnails,
  exportPages,
};

export { stageExportUtils };
