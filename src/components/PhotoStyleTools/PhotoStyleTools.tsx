import { useState, type FormEvent } from 'react';
import { ui } from '../../content/ui';
import { usePhotoStyles } from '../../hooks/usePhotoStyles';
import { photoStyleUtils } from '../../photo/photoStyleUtils';
import type { PhotoStyle, SavedStyle } from '../../photo/photoTypes';
import { PhotoThumb } from '../PhotoThumb/PhotoThumb';
import styles from './PhotoStyleTools.module.scss';

type PhotoStyleToolsProps = {
  uid: string | null;
  image: HTMLImageElement;
  style: PhotoStyle;
  canSave: boolean;
  onApply: (style: PhotoStyle) => void;
};

const PhotoStyleTools = ({ uid, image, style, canSave, onApply }: PhotoStyleToolsProps) => {
  const library = usePhotoStyles(uid);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [hasCodeError, setHasCodeError] = useState(false);
  const [shared, setShared] = useState<{ id: string; code: string } | null>(null);
  const texts = ui.photoEditor.styles;

  const handleSave = (event: FormEvent) => {
    event.preventDefault();
    library.save(name.trim() || `${texts.defaultName} ${library.styles.length + 1}`, style);
    setName('');
  };

  const handleImport = (event: FormEvent) => {
    event.preventDefault();
    const isImported = library.importCode(code);
    setHasCodeError(!isImported);
    if (isImported) setCode('');
  };

  const handleShare = (saved: SavedStyle) => {
    const sharedCode = photoStyleUtils.encode(saved);
    setShared({ id: saved.id, code: sharedCode });
    navigator.clipboard?.writeText(sharedCode).catch(() => undefined);
  };

  return (
    <section className={styles.tools}>
      <h3 className={styles.title}>{texts.title}</h3>

      <form className={styles.row} onSubmit={handleSave}>
        <input
          className={styles.input}
          value={name}
          maxLength={photoStyleUtils.MAX_NAME_LENGTH}
          placeholder={texts.namePlaceholder}
          aria-label={texts.namePlaceholder}
          onChange={(event) => setName(event.target.value)}
        />
        <button type="submit" className={styles.action} disabled={!canSave}>
          {texts.save}
        </button>
      </form>

      {library.styles.length === 0 && <p className={styles.hint}>{texts.empty}</p>}

      <ul className={styles.list}>
        {library.styles.map((saved) => (
          <li key={saved.id} className={styles.item}>
            <button type="button" className={styles.apply} onClick={() => onApply(saved.style)}>
              <span className={styles.preview}>
                <PhotoThumb image={image} style={saved.style} />
              </span>
              <span className={styles.name}>{saved.name}</span>
            </button>
            <button type="button" className={styles.small} onClick={() => handleShare(saved)}>
              {texts.share}
            </button>
            <button
              type="button"
              className={styles.remove}
              onClick={() => library.remove(saved.id)}
              aria-label={`${texts.remove}: ${saved.name}`}
            >
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" />
              </svg>
            </button>
            {shared?.id === saved.id && (
              <div className={styles.shared}>
                <input
                  className={styles.code}
                  value={shared.code}
                  readOnly
                  aria-label={texts.codeLabel}
                  onFocus={(event) => event.currentTarget.select()}
                />
                <p className={styles.hint}>{texts.shared}</p>
              </div>
            )}
          </li>
        ))}
      </ul>

      <form className={styles.row} onSubmit={handleImport}>
        <input
          className={styles.input}
          value={code}
          placeholder={texts.importPlaceholder}
          aria-label={texts.importPlaceholder}
          aria-invalid={hasCodeError}
          onChange={(event) => {
            setCode(event.target.value);
            setHasCodeError(false);
          }}
        />
        <button type="submit" className={styles.action} disabled={!code.trim()}>
          {texts.import}
        </button>
      </form>
      {hasCodeError && <p className={styles.error}>{texts.importError}</p>}
    </section>
  );
};

export { PhotoStyleTools };
