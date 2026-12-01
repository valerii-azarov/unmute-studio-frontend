import Konva from 'konva';
import { exportUtils } from './exportUtils';
import { fontUtils } from './fontUtils';

type Size = {
  width: number;
  height: number;
};

type ExportOptions = Size & {
  filename: string;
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

const canvasToBlob = (canvas: HTMLCanvasElement) => {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Canvas export failed'))), 'image/png');
  });
};

const PREVIEW_WIDTH = 300;
const PREVIEW_MAX_LENGTH = 50 * 1024;
const PREVIEW_QUALITIES = [0.7, 0.5, 0.35];

const withExportStage = <T>(stage: Konva.Stage, { width, height }: Size, run: (exportStage: Konva.Stage) => T) => {
  const container = document.createElement('div');
  const exportStage = new Konva.Stage({ container, width, height });
  try {
    stage
      .getLayers()
      .filter((layer) => !layer.hasName('ui'))
      .forEach((layer) => exportStage.add(layer.clone()));
    exportStage.find('.missingPhoto').forEach((node) => node.destroy());
    return run(exportStage);
  } finally {
    exportStage.destroy();
  }
};

const renderStagePng = async (stage: Konva.Stage, size: Size) => {
  await fontUtils.loadFonts();
  await waitForStageImages(stage);
  const canvas = withExportStage(stage, size, (exportStage) =>
    exportStage.toCanvas({ x: 0, y: 0, width: size.width, height: size.height, pixelRatio: 1 }),
  );
  return canvasToBlob(canvas);
};

const renderPreview = (stage: Konva.Stage, size: Size) => {
  return withExportStage(stage, size, (exportStage) => {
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
      if (url.startsWith('data:image/jpeg') && url.length <= PREVIEW_MAX_LENGTH) return url;
    }
    return null;
  });
};

const exportStagePng = async (stage: Konva.Stage, { width, height, filename }: ExportOptions) => {
  const blob = await renderStagePng(stage, { width, height });
  await exportUtils.saveBlob(blob, filename);
};

const stageExportUtils = {
  renderStagePng,
  renderPreview,
  exportStagePng,
};

export { stageExportUtils };
