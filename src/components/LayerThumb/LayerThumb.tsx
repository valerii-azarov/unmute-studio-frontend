import { Image as ImageIcon } from 'lucide';
import { fontCatalog } from '../../design/fontCatalog';
import type { DesignElement, Palette } from '../../design/types';
import { photoRefUtils } from '../../designs/photoRefUtils';
import { ElementPreview } from '../ElementPreview/ElementPreview';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import styles from './LayerThumb.module.scss';

const TEXT_SAMPLE = 'Aa';

type LayerThumbProps = {
  element: DesignElement;
  palette: Palette;
};

const LayerThumb = ({ element, palette }: LayerThumbProps) => {
  const thumbStyle = { background: palette.bg, color: palette.fg };

  const renderContent = () => {
    switch (element.type) {
      case 'image': {
        const hasPhoto = element.src !== '' && !photoRefUtils.isPhotoRef(element.src);
        if (!hasPhoto) return <IconGlyph node={ImageIcon} className={styles.glyph} />;
        return <img className={styles.image} src={element.src} alt="" draggable={false} />;
      }
      case 'text': {
        const textStyle = { fontFamily: fontCatalog.FONTS[element.font].family, color: palette[element.color] };
        return (
          <span className={styles.text} style={textStyle}>
            {TEXT_SAMPLE}
          </span>
        );
      }
      default:
        return <ElementPreview element={element} palette={palette} className={styles.preview} />;
    }
  };

  return (
    <span className={styles.thumb} style={thumbStyle} aria-hidden="true">
      {renderContent()}
    </span>
  );
};

export { LayerThumb };
