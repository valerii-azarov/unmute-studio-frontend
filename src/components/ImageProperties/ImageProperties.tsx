import { ui } from '../../content/ui';
import type { UpdateOptions } from '../../context/designContext';
import { useDesign } from '../../hooks/useDesign';
import type { ElementPatch, ImageElement } from '../../design/types';
import { pageUtils } from '../../design/pageUtils';
import { photoDropUtils } from '../../design/photoDropUtils';
import { photoLibraryUtils } from '../../designs/photoLibraryUtils';
import { photoRefUtils } from '../../designs/photoRefUtils';
import type { LoadedImage } from '../../utils/imageFileUtils';
import { BackgroundRemovalButton } from '../BackgroundRemovalButton/BackgroundRemovalButton';
import { FileButton } from '../FileButton/FileButton';
import { PhotoFormFields } from '../PhotoFormFields/PhotoFormFields';
import { PhotoFramingFields } from '../PhotoFramingFields/PhotoFramingFields';
import { PhotoSaveActions } from '../PhotoSaveActions/PhotoSaveActions';
import { PhotoStyleActions } from '../PhotoStyleActions/PhotoStyleActions';
import { ElementRangeField } from '../ElementRangeField/ElementRangeField';
import { PropertySection } from '../PropertySection/PropertySection';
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
  const { document, pageIndex, pageCount, setEditingId, select, replaceElements } = useDesign();
  const frames = ui.freeMode.frames;
  const pages = ui.freeMode.pages;
  const sections = ui.freeMode.propSections;
  const isEmpty = !element.src;
  const isPhotoMissing = photoRefUtils.isPhotoRef(element.src);
  const hasPhoto = !isEmpty && !isPhotoMissing;
  const canRemovePhoto = !isEmpty && Boolean(element.isFrame || element.collage);
  const needsUpload = isEmpty || isPhotoMissing;
  const uploadLabel = isEmpty ? frames.addPhoto : ui.freeMode.missingPhoto.upload;
  const canStretch = hasPhoto && pageCount > 1 && !element.collage;

  const handleImage = (image: LoadedImage) => {
    photoLibraryUtils.addImages([image]);
    onChange(
      isEmpty
        ? photoDropUtils.fromUpload(image.url)
        : {
            src: image.url,
            originalSrc: undefined,
            backdrop: undefined,
            isPersonInFront: undefined,
            focusX: undefined,
            zoom: undefined,
          },
    );
  };

  const handleRemovePhoto = () => onChange(photoDropUtils.EMPTY_PHOTO);

  const handlePanorama = () => {
    const panorama = { ...element, ...pageUtils.getPanoramaPatch(document, pageIndex) };
    const others = document.elements.filter((candidate) => candidate.id !== element.id);
    replaceElements([panorama, ...others]);
  };

  return (
    <>
      <PropertySection title={sections.photo}>
        {isEmpty && <p className={styles.missing}>{frames.emptyFrame}</p>}
        {isPhotoMissing && <p className={styles.missing}>{ui.freeMode.missingPhoto.text}</p>}
        {element.collage && (
          <button type="button" className={styles.replace} onClick={() => select(element.id)}>
            {frames.selectCollage}
          </button>
        )}
        {hasPhoto && (
          <button type="button" className={styles.edit} onClick={() => setEditingId(element.id)}>
            <svg className={styles.editIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
              <circle cx="16" cy="7" r="2" />
              <circle cx="10" cy="17" r="2" />
            </svg>
            {ui.photoEditor.open}
          </button>
        )}
        {hasPhoto && <BackgroundRemovalButton element={element} onChange={onChange} />}
        {hasPhoto && <PhotoStyleActions element={element} />}
        <FileButton className={needsUpload ? styles.upload : styles.replace} onImage={handleImage}>
          {needsUpload ? uploadLabel : ui.freeMode.props.replacePhoto}
        </FileButton>
        {canRemovePhoto && (
          <button type="button" className={styles.replace} onClick={handleRemovePhoto}>
            {frames.removePhoto}
          </button>
        )}
        {hasPhoto && <PhotoSaveActions element={element} />}
      </PropertySection>
      {(hasPhoto || canStretch) && (
        <PropertySection title={sections.frame}>
          {hasPhoto && (
            <Segmented
              label={ui.freeMode.props.fit}
              value={element.fit}
              options={FIT_OPTIONS}
              onChange={(fit) => onChange({ fit })}
            />
          )}
          {hasPhoto && element.fit === 'cover' && <PhotoFramingFields element={element} onChange={onChange} />}
          {canStretch && (
            <>
              <button type="button" className={styles.replace} onClick={handlePanorama}>
                {pages.panorama}
              </button>
              <p className={styles.missing}>{pages.panoramaHint}</p>
            </>
          )}
        </PropertySection>
      )}
      <PropertySection title={sections.form}>
        <PhotoFormFields form={element.form} onChange={onChange} />
        <ElementRangeField
          elementId={element.id}
          property="cornerRadius"
          label={ui.freeMode.props.cornerRadius}
          value={element.cornerRadius}
          unit="px"
          onChange={onChange}
        />
      </PropertySection>
    </>
  );
};

export { ImageProperties };
