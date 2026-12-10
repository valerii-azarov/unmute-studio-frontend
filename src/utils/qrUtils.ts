const ERROR_CORRECTION = 'M';
const AUTO_SIZE = 0;
const QUIET_MODULES = 2;

type QrMatrix = boolean[][];

const encodeUtf8 = (value: string) => [...new TextEncoder().encode(value)];

const createMatrix = async (value: string): Promise<QrMatrix | null> => {
  const { default: qrcode } = await import('qrcode-generator');
  qrcode.stringToBytes = encodeUtf8;

  try {
    const code = qrcode(AUTO_SIZE, ERROR_CORRECTION);
    code.addData(value);
    code.make();
    const size = code.getModuleCount();
    return Array.from({ length: size }, (_, row) =>
      Array.from({ length: size }, (_, column) => code.isDark(row, column)),
    );
  } catch {
    return null;
  }
};

const qrUtils = {
  QUIET_MODULES,
  createMatrix,
};

export { qrUtils, type QrMatrix };
