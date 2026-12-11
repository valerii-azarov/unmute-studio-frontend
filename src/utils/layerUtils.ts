import { ui } from '../content/ui';
import type { DesignElement } from '../design/types';
import { fitUtils } from './fitUtils';

const TEXT_PREVIEW_LENGTH = 28;

const getLayerName = (element: DesignElement) => {
  const names = ui.freeMode.layers.names;
  switch (element.type) {
    case 'text': {
      const plain = fitUtils.plainText(element.text).replace(/\s+/g, ' ').trim();
      if (!plain) return names.emptyText;
      const preview = plain.length > TEXT_PREVIEW_LENGTH ? `${plain.slice(0, TEXT_PREVIEW_LENGTH).trimEnd()}…` : plain;
      return `${ui.freeMode.elementTitles.text} · ${preview}`;
    }
    case 'image':
      if (element.collage) return `${names.collageCell} ${element.collage.index + 1}`;
      return element.isFrame ? names.frame : names.image;
    case 'shape':
      return names[element.shape];
    case 'brand':
      return names[element.brand];
    case 'qr':
      return names.qr;
    case 'table':
      return names.table;
    case 'sticker':
      return `${ui.freeMode.elementTitles.sticker} · ${ui.freeMode.stickers.names[element.sticker]}`;
    case 'icon':
      return `${ui.freeMode.elementTitles.icon} · ${ui.freeMode.icons.names[element.icon]}`;
  }
};

const layerUtils = {
  getLayerName,
};

export { layerUtils };
