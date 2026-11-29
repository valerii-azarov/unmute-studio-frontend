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

const renderStagePng = async (stage: Konva.Stage, { width, height }: Size) => {
  await fontUtils.loadFonts();
  await waitForStageImages(stage);

  const container = document.createElement('div');
  const exportStage = new Konva.Stage({ container, width, height });
  try {
    stage
      .getLayers()
      .filter((layer) => !layer.hasName('ui'))
      .forEach((layer) => exportStage.add(layer.clone()));
    const canvas = exportStage.toCanvas({ x: 0, y: 0, width, height, pixelRatio: 1 });
    return await canvasToBlob(canvas);
  } finally {
    exportStage.destroy();
  }
};

const exportStagePng = async (stage: Konva.Stage, { width, height, filename }: ExportOptions) => {
  const blob = await renderStagePng(stage, { width, height });
  await exportUtils.saveBlob(blob, filename);
};

const stageExportUtils = {
  renderStagePng,
  exportStagePng,
};

export { stageExportUtils };
