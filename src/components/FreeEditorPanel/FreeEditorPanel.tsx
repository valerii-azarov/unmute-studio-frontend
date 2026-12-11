import type Konva from 'konva';
import type { RefObject } from 'react';
import type { EditorTab, Format, Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { AddElements } from '../AddElements/AddElements';
import { AiPanel } from '../AiPanel/AiPanel';
import { BackgroundPanel } from '../BackgroundPanel/BackgroundPanel';
import { ComingSoon } from '../ComingSoon/ComingSoon';
import { DesignPanel } from '../DesignPanel/DesignPanel';
import { LayersPanel } from '../LayersPanel/LayersPanel';
import { PhotoPanel } from '../PhotoPanel/PhotoPanel';
import { PreviewPanel } from '../PreviewPanel/PreviewPanel';
import { SelectionPanel } from '../SelectionPanel/SelectionPanel';
import { StickerPanel } from '../StickerPanel/StickerPanel';
import { TextPanel } from '../TextPanel/TextPanel';
import styles from './FreeEditorPanel.module.scss';

type FreeEditorPanelProps = {
  stageRef: RefObject<Konva.Stage | null>;
  activeTab: EditorTab | null;
  isPropertiesOpen: boolean;
  onClose: () => void;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
  onRestart: () => void;
  onSaveTemplate: () => void;
  templateNotice: string | null;
};

const FreeEditorPanel = (props: FreeEditorPanelProps) => {
  const { activeTab, isPropertiesOpen, onClose, onFormatChange, onThemeChange, onReset, onRestart } = props;
  const { onSaveTemplate, templateNotice, stageRef } = props;
  const texts = ui.editorTabs;

  const renderTab = (tab: EditorTab) => {
    switch (tab) {
      case 'design':
        return (
          <DesignPanel
            onFormatChange={onFormatChange}
            onThemeChange={onThemeChange}
            onReset={onReset}
            onRestart={onRestart}
            onSaveTemplate={onSaveTemplate}
            templateNotice={templateNotice}
          />
        );
      case 'elements':
        return <AddElements />;
      case 'text':
        return <TextPanel />;
      case 'photos':
        return <PhotoPanel />;
      case 'background':
        return <BackgroundPanel />;
      case 'stickers':
        return <StickerPanel />;
      case 'preview':
        return <PreviewPanel stageRef={stageRef} />;
      case 'layers':
        return <LayersPanel />;
      case 'ai':
        return <AiPanel />;
      default:
        return <ComingSoon tab={tab} />;
    }
  };

  if (isPropertiesOpen) return <SelectionPanel />;

  if (!activeTab) return null;

  return (
    <section key={activeTab} className={styles.tab} aria-label={texts.tabs[activeTab]}>
      <div className={styles.head}>
        <h2 className={styles.title}>{texts.tabs[activeTab]}</h2>
        <button type="button" className={styles.close} onClick={onClose} aria-label={texts.close} title={texts.close}>
          <svg className={styles.closeIcon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="m15 6-6 6 6 6" />
          </svg>
        </button>
      </div>
      {renderTab(activeTab)}
    </section>
  );
};

export { FreeEditorPanel };
