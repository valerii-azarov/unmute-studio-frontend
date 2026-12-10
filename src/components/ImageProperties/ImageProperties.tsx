import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { useDesign } from '../../hooks/useDesign';
import type { ElementPatch, ImageElement } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { FileButton } from '../FileButton/FileButton';
import { PhotoFormFields } from '../PhotoFormFields/PhotoFormFields';
import { PhotoSaveActions } from '../PhotoSaveActions/PhotoSaveActions';
import { PhotoStyleActions } from '../PhotoStyleActions/PhotoStyleActions';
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
  const { setEditingId } = useDesign();
  const isPhotoMissing = photoRefUtils.isPhotoRef(element.src);

  const handleImage = (image: LoadedImage) => onChange({ src: image.url });

  return (
    <>
      {isPhotoMissing && <p className={styles.missing}>{ui.freeMode.missingPhoto.text}</p>}
      {!isPhotoMissing && (
        <button type="button" className={styles.edit} onClick={() => setEditingId(element.id)}>
          <svg className={styles.editIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
            <circle cx="16" cy="7" r="2" />
            <circle cx="10" cy="17" r="2" />
          </svg>
          {ui.photoEditor.open}
        </button>
      )}
      {!isPhotoMissing && <PhotoStyleActions element={element} />}
      <FileButton className={isPhotoMissing ? styles.upload : styles.replace} onImage={handleImage}>
        {isPhotoMissing ? ui.freeMode.missingPhoto.upload : ui.freeMode.props.replacePhoto}
      </FileButton>
      <Segmented
        label={ui.freeMode.props.fit}
        value={element.fit}
        options={FIT_OPTIONS}
        onChange={(fit) => onChange({ fit })}
      />
      <PhotoFormFields form={element.form} onChange={onChange} />
      <ElementRangeField
        elementId={element.id}
        property="cornerRadius"
        label={ui.freeMode.props.cornerRadius}
        value={element.cornerRadius}
        unit="px"
        onChange={onChange}
      />
      {!isPhotoMissing && <PhotoSaveActions element={element} />}
    </>
  );
};

export { ImageProperties };
