import type Konva from 'konva';
import { useRef, useState, type ReactNode } from 'react';
import { DesignStage } from '../../components/DesignStage/DesignStage';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { FreeEditorPanel } from '../../components/FreeEditorPanel/FreeEditorPanel';
import { FORMATS } from '../../content/formats';
import type { Format, Photo, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { DesignProvider } from '../../context/DesignProvider';
import { buildCoverDocument } from '../../design/templates/coverDocument';
import { useDesign } from '../../hooks/useDesign';
import { useFontsReady } from '../../hooks/useFontsReady';
import { stageExportUtils } from '../../utils/stageExportUtils';
import styles from './FreeEditor.module.scss';

type FreeEditorClassNames = {
  stage: string;
  panel: string;
  actions: string;
};

type FreeEditorProps = {
  values: Values;
  photo: Photo | null;
  format: Format;
  theme: Theme;
  panelHeader: ReactNode;
  classNames: FreeEditorClassNames;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
};

const FreeEditor = (props: FreeEditorProps) => {
  const { values, photo, format, theme, panelHeader, classNames } = props;
  const isFontsReady = useFontsReady();

  if (!isFontsReady) {
    return (
      <>
        <section className={classNames.stage} aria-label={ui.previewLabel}>
          <p className={styles.loading}>{ui.freeMode.loading}</p>
        </section>
        <aside className={classNames.panel}>{panelHeader}</aside>
      </>
    );
  }

  return (
    <DesignProvider key={format} createInitialDocument={() => buildCoverDocument({ values, format, theme, photo })}>
      <FreeEditorContent {...props} />
    </DesignProvider>
  );
};

const FreeEditorContent = ({
  values,
  photo,
  panelHeader,
  classNames,
  onFormatChange,
  onThemeChange,
}: FreeEditorProps) => {
  const { document, load, setTheme, select } = useDesign();
  const stageRef = useRef<Konva.Stage>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [hasError, setHasError] = useState(false);

  const changeTheme = (next: Theme) => {
    setTheme(next);
    onThemeChange(next);
  };

  const reset = () => {
    load(buildCoverDocument({ values, photo, format: document.format, theme: document.theme }));
  };

  const download = async () => {
    const stage = stageRef.current;
    if (!stage || isExporting) return;

    setIsExporting(true);
    setHasError(false);
    select(null);
    try {
      const { width, height } = FORMATS[document.format];
      const date = new Date().toISOString().slice(0, 10);
      const filename = `${ui.filePrefix}-cover-${document.format}-${date}.png`;
      await stageExportUtils.exportStagePng(stage, { width, height, filename });
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <section className={classNames.stage} aria-label={ui.previewLabel}>
        <DesignStage stageRef={stageRef} />
      </section>

      <aside className={classNames.panel}>
        {panelHeader}
        <FreeEditorPanel
          format={document.format}
          theme={document.theme}
          onFormatChange={onFormatChange}
          onThemeChange={changeTheme}
          onReset={reset}
        />
      </aside>

      <div className={classNames.actions}>
        <DownloadBar hasOverflow={false} hasError={hasError} isExporting={isExporting} onDownload={download} />
      </div>
    </>
  );
};

export { FreeEditor };
