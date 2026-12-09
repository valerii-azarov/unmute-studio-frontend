import { useRef, type ReactNode } from 'react';
import { Canvas } from '../../components/Canvas/Canvas';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { HudFrame } from '../../components/HudFrame/HudFrame';
import { EditorHeader } from '../../components/EditorHeader/EditorHeader';
import { EditorPanel } from '../../components/EditorPanel/EditorPanel';
import { Preview } from '../../components/Preview/Preview';
import type { TemplateId, TemplateViewProps } from '../../content/types';
import { ui } from '../../content/ui';
import { useClassicEditor } from '../../hooks/useClassicEditor';
import { useDownload } from '../../hooks/useDownload';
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

const Editor = () => {
  const editor = useClassicEditor();
  const { template, format, theme, values, photo } = editor;
  const canvasRef = useRef<HTMLDivElement>(null);
  const hasOverflow = useOverflowCheck(canvasRef);
  const exporter = useDownload({ template: template.id, format });
  const templateView = TEMPLATE_RENDERERS[template.id]({ values, format, photo: template.hasPhoto ? photo : null });

  const handleDownload = () => {
    const node = canvasRef.current;
    if (node) exporter.download((options) => exportUtils.exportPng(node, options));
  };

  return (
    <div className={styles.editor} data-screen="classic">
      <header className={styles.topbar}>
        <EditorHeader title={ui.classic.title} note={ui.classic.subtitle} onBack={routeUtils.goHome} />
      </header>

      <section className={styles.stage} aria-label={ui.previewLabel}>
        <HudFrame className={styles.stageFrame} />
        <Preview format={format}>
          <Canvas ref={canvasRef} format={format} theme={theme}>
            {templateView}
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
          onTemplateChange={editor.setTemplateId}
          onFormatChange={editor.setFormat}
          onThemeChange={editor.setTheme}
          onValueChange={editor.setValue}
          onReset={editor.resetValues}
          onPhotoChange={editor.setPhoto}
        />
      </aside>

      <div className={styles.actions}>
        <DownloadBar
          hasOverflow={hasOverflow}
          hasError={exporter.hasError}
          isExporting={exporter.isExporting}
          onDownload={handleDownload}
        />
      </div>
    </div>
  );
};

export { Editor };
