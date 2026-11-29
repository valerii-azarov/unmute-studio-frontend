import type { Format, TemplateId, Theme } from '../../content/types';
import { designTokens } from '../../design/designTokens';
import { useDesign } from '../../hooks/useDesign';
import { AddElements } from '../AddElements/AddElements';
import { DocumentProperties } from '../DocumentProperties/DocumentProperties';
import { ElementProperties } from '../ElementProperties/ElementProperties';
import { HistoryButtons } from '../HistoryButtons/HistoryButtons';
import { LayersPanel } from '../LayersPanel/LayersPanel';
import styles from './FreeEditorPanel.module.scss';

type FreeEditorPanelProps = {
  onTemplateChange: (template: TemplateId) => void;
  onFormatChange: (format: Format) => void;
  onThemeChange: (theme: Theme) => void;
  onReset: () => void;
  onRestart: () => void;
};

const FreeEditorPanel = ({
  onTemplateChange,
  onFormatChange,
  onThemeChange,
  onReset,
  onRestart,
}: FreeEditorPanelProps) => {
  const { document, selected, select, updateElement, duplicateElement, removeElement } = useDesign();
  const palette = designTokens.PALETTES[document.theme];

  return (
    <div className={styles.panel}>
      {selected ? (
        <div className={styles.sheet}>
          <ElementProperties
            element={selected}
            palette={palette}
            onChange={updateElement}
            onDuplicate={duplicateElement}
            onRemove={removeElement}
            onDone={() => select(null)}
          />
        </div>
      ) : (
        <>
          <HistoryButtons />
          <DocumentProperties
            template={document.template}
            format={document.format}
            theme={document.theme}
            onTemplateChange={onTemplateChange}
            onFormatChange={onFormatChange}
            onThemeChange={onThemeChange}
            onReset={onReset}
            onRestart={onRestart}
          />
        </>
      )}
      <div className={selected ? styles.addWhenSelected : styles.add}>
        <AddElements />
      </div>
      <div className={selected ? styles.addWhenSelected : styles.add}>
        <LayersPanel />
      </div>
    </div>
  );
};

export { FreeEditorPanel };
