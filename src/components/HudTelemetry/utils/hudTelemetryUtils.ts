import type { DesignElement } from '../../../design/types';

const PERCENT = 100;
const PAD = 2;

type FrameTextInput = {
  pageIndex: number;
  pageCount: number;
  width: number;
  height: number;
  scale: number;
};

const pad = (value: number) => String(value).padStart(PAD, '0');

const getPageText = ({ pageIndex, pageCount }: FrameTextInput) => `${pad(pageIndex + 1)}/${pad(pageCount)}`;

const getDetailText = ({ width, height, scale }: FrameTextInput) => {
  return `· ${width}×${height} · ${Math.round(scale * PERCENT)}%`;
};

const getElementText = (element: DesignElement, pageOffset: number) => {
  const values = [
    `X ${Math.round(element.x - pageOffset)}`,
    `Y ${Math.round(element.y)}`,
    `W ${Math.round(element.width)}`,
    `H ${Math.round(element.height)}`,
  ];
  return values.join('  ');
};

const getRotationText = (element: DesignElement) => `R ${Math.round(element.rotation)}°`;

const getCursorText = (x: number, y: number) => `X ${Math.round(x)}  Y ${Math.round(y)}`;

const hudTelemetryUtils = {
  getPageText,
  getDetailText,
  getElementText,
  getRotationText,
  getCursorText,
};

export { hudTelemetryUtils };
