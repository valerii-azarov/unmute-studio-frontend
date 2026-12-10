import type { EditorTab, Format, Theme } from '../../content/types';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { useDesign } from '../../hooks/useDesign';
import { AddElements } from '../AddElements/AddElements';
import { ComingSoon } from '../ComingSoon/ComingSoon';
import { DocumentProperties } from '../DocumentProperties/DocumentProperties';
import { ElementProperties } from '../ElementProperties/ElementProperties';
import { LayersPanel } from '../LayersPanel/LayersPanel';
import { SelectionProperties } from '../SelectionProperties/SelectionProperties';
import styles from './FreeEditorPanel.module.scss';

type FreeEditorPanelProps = {
  activeTab: EditorTab | null;
  isPropertiesOpen: boolean;
  onClose: () => void;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
  onRestart: () => void;
};

const FreeEditorPanel = (props: FreeEditorPanelProps) => {
  const { activeTab, isPropertiesOpen, onClose, onFormatChange, onThemeChange, onReset, onRestart } = props;
  const { document, selected, selection, select, updateElement, duplicateElements, removeElements } = useDesign();
  const texts = ui.editorTabs;

  const renderTab = (tab: EditorTab) => {
    switch (tab) {
      case 'design':
        return (
          <>
            <DocumentProperties
              format={document.format}
              theme={document.theme}
              onFormatChange={onFormatChange}
              onThemeChange={onThemeChange}
              onReset={onReset}
              onRestart={onRestart}
            />
            <ComingSoon items={['pages', 'templates']} />
          </>
        );
      case 'elements':
        return (
          <>
            <AddElements group="elements" />
            <ComingSoon items={['shapes', 'qr']} />
          </>
        );
      case 'text':
        return (
          <>
            <AddElements group="text" />
            <ComingSoon items={['textStyles', 'textEffects']} />
          </>
        );
      case 'photos':
        return (
          <>
            <AddElements group="photos" />
            <ComingSoon items={['frames', 'collages']} />
          </>
        );
      case 'layers':
        return <LayersPanel />;
    }
  };

  if (isPropertiesOpen && selection.length > 1)
    return <SelectionProperties selection={selection} onDone={() => select(null)} />;

  if (isPropertiesOpen && selected) {
    return (
      <ElementProperties
        element={selected}
        palette={designTokens.PALETTES[document.theme]}
        onChange={updateElement}
        format={document.format}
        onDuplicate={(id) => duplicateElements([id])}
        onRemove={(id) => removeElements([id])}
        onDone={() => select(null)}
      />
    );
  }

  if (!activeTab) return null;

  return (
    <section className={styles.tab} aria-label={texts.tabs[activeTab]}>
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
