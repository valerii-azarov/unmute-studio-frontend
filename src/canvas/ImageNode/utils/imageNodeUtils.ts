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

const imageNodeUtils = {
  getCoverCrop,
};

export { imageNodeUtils };
