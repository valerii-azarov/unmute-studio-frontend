const LINE_CHAR_WIDTH = 0.7;
const WORD_CHAR_WIDTH = 0.78;
const MAX_LINE_SHRINK = 0.75;
const MIN_FONT_SIZE = 64;

type FitOptions = {
  steps: [number, number][];
  width: number;
  min?: number;
};

const plainText = (text: string) => {
  return text.replace(/[*~]/g, '');
};

const getStepSize = (length: number, steps: [number, number][]) => {
  const step = steps.find(([maxChars]) => length <= maxChars);
  return step ? step[1] : steps[steps.length - 1][1];
};

const fitFontSize = (text: string, { steps, width, min = MIN_FONT_SIZE }: FitOptions) => {
  const plain = plainText(text).trim();
  let size = getStepSize(plain.length, steps);

  const lines = plain.split('\n');
  if (lines.length > 1) {
    const longestLine = Math.max(...lines.map((line) => line.trim().length), 1);
    const sizeByLine = width / (longestLine * LINE_CHAR_WIDTH);
    if (sizeByLine >= size * MAX_LINE_SHRINK) size = Math.min(size, sizeByLine);
  }

  const longestWord = plain.split(/\s+/).reduce((max, word) => Math.max(max, word.length), 1);
  size = Math.min(size, width / (longestWord * WORD_CHAR_WIDTH));

  return Math.max(min, Math.floor(size));
};

const fitUtils = {
  plainText,
  fitFontSize,
};

export { fitUtils };
