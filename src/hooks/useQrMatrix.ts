import { useEffect, useState } from 'react';
import { qrUtils, type QrMatrix } from '../utils/qrUtils';

type QrState = {
  value: string;
  matrix: QrMatrix | null;
};

const useQrMatrix = (value: string) => {
  const [state, setState] = useState<QrState | null>(null);

  useEffect(() => {
    let isCurrent = true;
    qrUtils.createMatrix(value).then((matrix) => {
      if (isCurrent) setState({ value, matrix });
    });

    return () => {
      isCurrent = false;
    };
  }, [value]);

  return state?.value === value ? state.matrix : null;
};

export { useQrMatrix };
