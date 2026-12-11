import { useEffect, useState } from 'react';

const useImageElement = (src: string) => {
  const [loaded, setLoaded] = useState<{ src: string; image: HTMLImageElement } | null>(null);

  useEffect(() => {
    if (!src) return;

    let isActive = true;
    const image = new window.Image();
    image.onload = () => {
      if (isActive) setLoaded({ src, image });
    };
    image.src = src;

    return () => {
      isActive = false;
      image.onload = null;
    };
  }, [src]);

  return loaded?.src === src ? loaded.image : null;
};

export { useImageElement };
