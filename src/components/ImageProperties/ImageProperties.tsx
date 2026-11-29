import { ui } from '../../content/ui';
import { useDesign } from '../../hooks/useDesign';
import type { UpdateOptions } from '../../context/designContext';
import type { ElementPatch, ImageElement } from '../../design/types';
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
  const replace = async (file: File) => {
    try {
      const image = await imageFileUtils.readImage(file);
      onChange({ src: image.url });
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <>
      <FileButton className={styles.replace} onFile={replace}>
        {ui.freeMode.props.replacePhoto}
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
        min={0}
        max={300}
        unit="px"
        onChange={(cornerRadius) => onChange({ cornerRadius }, { coalesceKey: `cornerRadius:${element.id}` })}
      />
    </>
  );
};

export { ImageProperties };
