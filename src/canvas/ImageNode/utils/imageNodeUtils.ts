const getCoverCrop = (image: HTMLImageElement, width: number, height: number, focusY: number) => {
  const naturalWidth = image.naturalWidth || 1;
  const naturalHeight = image.naturalHeight || 1;
  const boxRatio = width / height;

  if (naturalWidth / naturalHeight > boxRatio) {
    const cropWidth = naturalHeight * boxRatio;
    return { x: (naturalWidth - cropWidth) / 2, y: 0, width: cropWidth, height: naturalHeight };
  }

  const cropHeight = naturalWidth / boxRatio;
  return { x: 0, y: ((naturalHeight - cropHeight) * focusY) / 100, width: naturalWidth, height: cropHeight };
};

const getContainRect = (image: HTMLImageElement, width: number, height: number) => {
  const naturalWidth = image.naturalWidth || 1;
  const naturalHeight = image.naturalHeight || 1;
  const scale = Math.min(width / naturalWidth, height / naturalHeight);
  const drawWidth = naturalWidth * scale;
  const drawHeight = naturalHeight * scale;
  return { x: (width - drawWidth) / 2, y: (height - drawHeight) / 2, width: drawWidth, height: drawHeight };
};

const clampRadius = (radius: number, width: number, height: number) => {
  return Math.max(0, Math.min(radius, width / 2, height / 2));
};

const imageNodeUtils = {
  getCoverCrop,
  getContainRect,
  clampRadius,
};

export { imageNodeUtils };
