const FONT_FACES = [
  '400 16px Unbounded',
  '600 16px Unbounded',
  '800 16px Unbounded',
  '400 16px Manrope',
  '500 16px Manrope',
  '700 16px Manrope',
  '400 16px "Marck Script"',
];

const FONT_SAMPLE = 'UNMUTE Твій голос ґєії 0123';

const loadFonts = async () => {
  await Promise.all(
    FONT_FACES.map((face) => {
      return document.fonts.load(face, FONT_SAMPLE).catch(() => []);
    }),
  );
  await document.fonts.ready;
};

const fontUtils = {
  loadFonts,
};

export { fontUtils };
