import { lazy, Suspense, useRef, useState, type ReactNode } from 'react';
import { Canvas } from '../../components/Canvas/Canvas';
import { DownloadBar } from '../../components/DownloadBar/DownloadBar';
import { EditorPanel } from '../../components/EditorPanel/EditorPanel';
import { ModeSwitch } from '../../components/ModeSwitch/ModeSwitch';
import { Preview } from '../../components/Preview/Preview';
import { Topbar } from '../../components/Topbar/Topbar';
import { UserMenu } from '../../components/UserMenu/UserMenu';
import { FORMATS } from '../../content/formats';
import { TEMPLATES } from '../../content/templates';
import type { Format, Photo, TemplateId, TemplateViewProps, Theme, Values } from '../../content/types';
import { ui } from '../../content/ui';
import { useOverflowCheck } from '../../hooks/useOverflowCheck';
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

const FREE_MODE_TEMPLATES: TemplateId[] = ['cover', 'quote', 'event'];

const FreeEditor = lazy(() => {
  return import('../FreeEditor/FreeEditor').then((module) => ({ default: module.FreeEditor }));
});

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
  const [isFreeMode, setIsFreeMode] = useState(false);
  const canvasRef = useRef<HTMLDivElement>(null);
  const hasOverflow = useOverflowCheck(canvasRef);

  const template = TEMPLATES.find((item) => item.id === templateId) ?? TEMPLATES[0];
  const values = valuesById[template.id];
  const size = FORMATS[format];
  const canUseFreeMode = FREE_MODE_TEMPLATES.includes(template.id);
  const showFreeMode = isFreeMode && canUseFreeMode;
  const modeSwitch = canUseFreeMode && (
    <div className={styles.modeSwitch}>
      <ModeSwitch isOn={showFreeMode} onChange={setIsFreeMode} />
    </div>
  );

  const setValue = (key: string, value: string) => {
    setValuesById((previous) => ({ ...previous, [template.id]: { ...previous[template.id], [key]: value } }));
  };

  const resetValues = () => {
    setValuesById((previous) => ({ ...previous, [template.id]: { ...template.defaults } }));
  };

  const download = async () => {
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
    <div className={styles.editor}>
      <header className={styles.topbar}>
        <Topbar />
        <UserMenu />
      </header>

      {showFreeMode ? (
        <Suspense fallback={<section className={styles.stage} aria-label={ui.previewLabel} />}>
          <FreeEditor
            templateId={template.id}
            valuesById={valuesById}
            photo={photo}
            format={format}
            theme={theme}
            panelHeader={modeSwitch}
            classNames={{ stage: styles.stage, panel: styles.panel, actions: styles.actions }}
            onTemplateChange={setTemplateId}
            onFormatChange={setFormat}
            onThemeChange={setTheme}
          />
        </Suspense>
      ) : (
        <>
          <section className={styles.stage} aria-label={ui.previewLabel}>
            <Preview format={format}>
              <Canvas ref={canvasRef} format={format} theme={theme}>
                {TEMPLATE_RENDERERS[template.id]({ values, format, photo: template.hasPhoto ? photo : null })}
              </Canvas>
            </Preview>
          </section>

          <aside className={styles.panel}>
            {modeSwitch}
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
              onReset={resetValues}
              onPhotoChange={setPhoto}
            />
          </aside>

          <div className={styles.actions}>
            <DownloadBar
              hasOverflow={hasOverflow}
              hasError={hasError}
              isExporting={isExporting}
              onDownload={download}
            />
          </div>
        </>
      )}
    </div>
  );
};

export { Editor };
