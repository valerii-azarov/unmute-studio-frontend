import { useRef, useState, type ReactNode } from 'react';
import { Canvas } from '../../components/Canvas/Canvas';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { EditorHeader } from '../../components/EditorHeader/EditorHeader';
import { EditorPanel } from '../../components/EditorPanel/EditorPanel';
import { Preview } from '../../components/Preview/Preview';
import { FORMATS } from '../../content/formats';
import { TEMPLATES } from '../../content/templates';
import type { Format, Photo, TemplateId, TemplateViewProps, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { useOverflowCheck } from '../../hooks/useOverflowCheck';
import { routeUtils } from '../../routes/utils/routeUtils';
import { Cover } from '../../templates/Cover/Cover';
import { Event } from '../../templates/Event/Event';
import { Quote } from '../../templates/Quote/Quote';
import { exportUtils } from '../../utils/exportUtils';
import styles from './Editor.module.scss';

const TEMPLATE_RENDERERS: Record<TemplateId, (props: TemplateViewProps) => ReactNode> = {
  cover: (props) => <Cover {...props} />,
  quote: (props) => <Quote {...props} />,
  event: (props) => <Event {...props} />,
};

const INITIAL_VALUES = Object.fromEntries(
  TEMPLATES.map((template) => [template.id, { ...template.defaults }]),
) as Record<TemplateId, Values>;

const Editor = () => {
  const [templateId, setTemplateId] = useState<TemplateId>(TEMPLATES[0].id);
  const [format, setFormat] = useState<Format>('post');
  const [theme, setTheme] = useState<Theme>('dark');
  const [valuesById, setValuesById] = useState(INITIAL_VALUES);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [hasError, setHasError] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const hasOverflow = useOverflowCheck(canvasRef);

  const template = TEMPLATES.find((item) => item.id === templateId) ?? TEMPLATES[0];
  const values = valuesById[template.id];
  const size = FORMATS[format];

  const setValue = (key: string, value: string) => {
    setValuesById((previous) => ({ ...previous, [template.id]: { ...previous[template.id], [key]: value } }));
  };

  const handleReset = () => {
    setValuesById((previous) => ({ ...previous, [template.id]: { ...template.defaults } }));
  };

  const handleDownload = async () => {
    const node = canvasRef.current;
    if (!node || isExporting) return;

    setIsExporting(true);
    setHasError(false);
    try {
      const date = new Date().toISOString().slice(0, 10);
      const filename = `${ui.filePrefix}-${template.id}-${format}-${date}.png`;
      await exportUtils.exportPng(node, { width: size.width, height: size.height, filename });
    } catch (error) {
      console.error(error);
      setHasError(true);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className={styles.editor} data-screen="classic">
      <header className={styles.topbar}>
        <EditorHeader title={ui.classic.title} note={ui.classic.subtitle} onBack={routeUtils.goHome} />
      </header>

      <section className={styles.stage} aria-label={ui.previewLabel}>
        <Preview format={format}>
          <Canvas ref={canvasRef} format={format} theme={theme}>
            {TEMPLATE_RENDERERS[template.id]({ values, format, photo: template.hasPhoto ? photo : null })}
          </Canvas>
        </Preview>
      </section>

      <aside className={styles.panel}>
        <p className={styles.note}>{ui.classic.note}</p>
        <EditorPanel
          template={template}
          format={format}
          theme={theme}
          values={values}
          photo={photo}
          onTemplateChange={setTemplateId}
          onFormatChange={setFormat}
          onThemeChange={setTheme}
          onValueChange={setValue}
          onReset={handleReset}
          onPhotoChange={setPhoto}
        />
      </aside>

      <div className={styles.actions}>
        <DownloadBar
          hasOverflow={hasOverflow}
          hasError={hasError}
          isExporting={isExporting}
          onDownload={handleDownload}
        />
      </div>
    </div>
  );
};

export { Editor };
