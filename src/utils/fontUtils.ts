import { fontCatalog } from '../design/fontCatalog';
import type { DesignDocument, FontToken } from '../design/types';

const FONT_SAMPLE = 'UNMUTE Твій голос ґєії 0123';
const FACE_SIZE = '16px';

const getFaces = (font: FontToken) => {
  const { family, weights } = fontCatalog.FONTS[font];
  return weights.map((weight) => `${weight} ${FACE_SIZE} ${family}`);
};

const loadFonts = async (fonts: FontToken[] = fontCatalog.BASE_FONTS) => {
  const faces = [...new Set(fonts)].flatMap(getFaces);
  await Promise.all(faces.map((face) => document.fonts.load(face, FONT_SAMPLE).catch(() => [])));
  await document.fonts.ready;
};

const getDocumentFonts = (document: DesignDocument): FontToken[] => {
  const used = document.elements.flatMap((element) => (element.type === 'text' ? [element.font] : []));
  return [...new Set([...fontCatalog.BASE_FONTS, ...used])];
};

const fontUtils = {
  loadFonts,
  getDocumentFonts,
};

export { fontUtils };
