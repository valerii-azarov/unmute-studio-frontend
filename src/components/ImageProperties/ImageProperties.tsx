import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import type { ElementPatch, ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';
import { Segmented } from '../Segmented/Segmented';
import styles from './ImageProperties.module.scss';

const FIT_OPTIONS: { value: ImageElement['fit']; label: string }[] = [
  { value: 'cover', label: ui.freeMode.fits.cover },
  { value: 'contain', label: ui.freeMode.fits.contain },
];

type ImagePropertiesProps = {
  element: ImageElement;
  onChange: (patch: ElementPatch, options?: UpdateOptions) => void;
};

const ImageProperties = ({ element, onChange }: ImagePropertiesProps) => {
  const isPhotoMissing = photoRefUtils.isPhotoRef(element.src);

  const handleImage = (image: LoadedImage) => onChange({ src: image.url });

  return (
    <>
      {isPhotoMissing && <p className={styles.missing}>{ui.freeMode.missingPhoto.text}</p>}
      <FileButton className={isPhotoMissing ? styles.upload : styles.replace} onImage={handleImage}>
        {isPhotoMissing ? ui.freeMode.missingPhoto.upload : ui.freeMode.props.replacePhoto}
      </FileButton>
      <Segmented
        label={ui.freeMode.props.fit}
        value={element.fit}
        options={FIT_OPTIONS}
        onChange={(fit) => onChange({ fit })}
      />
      <ElementRangeField
        elementId={element.id}
        property="cornerRadius"
        label={ui.freeMode.props.cornerRadius}
        value={element.cornerRadius}
        unit="px"
        onChange={onChange}
      />
    </>
  );
};

export { ImageProperties };
