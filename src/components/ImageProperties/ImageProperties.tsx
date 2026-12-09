import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { PROPERTY_RANGES } from '../../design/propertyRanges';
import type { ElementPatch, ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { useDesign } from '../../hooks/useDesign';
import { imageFileUtils } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import { RangeField } from '../RangeField/RangeField';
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
  const { endCoalesce } = useDesign();
  const isMissing = photoRefUtils.isPhotoRef(element.src);
  const handleReplace = async (file: File) => {
    try {
      const image = await imageFileUtils.readImage(file);
      onChange({ src: image.url });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      {isMissing && <p className={styles.missing}>{ui.freeMode.missingPhoto.text}</p>}
      <FileButton className={isMissing ? styles.upload : styles.replace} onFile={handleReplace}>
        {isMissing ? ui.freeMode.missingPhoto.upload : ui.freeMode.props.replacePhoto}
      </FileButton>
      <Segmented
        label={ui.freeMode.props.fit}
        value={element.fit}
        options={FIT_OPTIONS}
        onChange={(fit) => onChange({ fit })}
      />
      <RangeField
        onCommit={endCoalesce}
        label={ui.freeMode.props.cornerRadius}
        value={element.cornerRadius}
        {...PROPERTY_RANGES.cornerRadius}
        unit="px"
        onChange={(cornerRadius) => onChange({ cornerRadius }, { coalesceKey: `cornerRadius:${element.id}` })}
      />
    </>
  );
};

export { ImageProperties };
