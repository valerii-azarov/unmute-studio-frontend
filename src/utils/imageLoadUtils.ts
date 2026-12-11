const load = async (src: string) => {
  const image = new Image();
  image.src = src;
  await image.decode();
  return image;
};

const imageLoadUtils = {
  load,
};

export { imageLoadUtils };
