import { usePhotoThumb } from '../../hooks/usePhotoThumb';
import type { PhotoStyle } from '../../photo/photoTypes';
import styles from './PhotoThumb.module.scss';

type PhotoThumbProps = {
  image: HTMLImageElement;
  style: PhotoStyle;
};

const PhotoThumb = ({ image, style }: PhotoThumbProps) => {
  const canvasRef = usePhotoThumb(image, style);

  return <canvas ref={canvasRef} className={styles.thumb} aria-hidden="true" />;
};

export { PhotoThumb };
