type LoadedImage = {
  url: string;
  width: number;
  height: number;
};

const readImage = (file: File) => {
  return new Promise<LoadedImage>((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Not an image'));
      return;
    }
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.onload = () => resolve({ url, width: image.naturalWidth, height: image.naturalHeight });
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Image failed to load'));
    };
    image.src = url;
  });
};

const imageFileUtils = {
  readImage,
};

export { imageFileUtils, type LoadedImage };
