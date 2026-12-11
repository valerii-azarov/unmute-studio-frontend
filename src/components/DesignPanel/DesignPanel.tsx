import type { Format } from '../../content/types';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import type { ColorToken } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ColorReplaceFields } from '../ColorReplaceFields/ColorReplaceFields';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import { FormatCards } from '../FormatCards/FormatCards';
import { PaletteCards, type PaletteChoice } from '../PaletteCards/PaletteCards';
import { PanelSection } from '../PanelSection/PanelSection';
import { ProMark } from '../ProMark/ProMark';
import styles from './DesignPanel.module.scss';

const TEXTS = ui.freeMode.design;

type DesignPanelProps = {
  onFormatChange: (format: Format) => void;
  onReset: () => void;
  onRestart: () => void;
  onSaveTemplate: () => void;
  templateNotice: string | null;
};

const DesignPanel = (props: DesignPanelProps) => {
  const { onFormatChange, onReset, onRestart, onSaveTemplate, templateNotice } = props;
  const { document, setBackground, setPalette } = useDesign();
  const access = usePlanAccess();
  const canSaveTemplate = access.can('userTemplates');
  const templatePlan = canSaveTemplate ? null : access.getRequiredPlan('userTemplates');
  const palette = designTokens.getPalette(document);
  const paletteChoice = { theme: document.theme, paletteId: document.paletteId ?? null };
  const palettePlan = access.can('colorPalettes') ? null : access.getRequiredPlan('colorPalettes');

  const handleSaveTemplate = () => {
    if (canSaveTemplate) onSaveTemplate();
    else access.requestUpgrade('userTemplates');
  };

  const handlePalette = ({ theme, paletteId }: PaletteChoice) => setPalette(theme, paletteId);

  const handleBackground = (token: ColorToken | null) => {
    if (token) setBackground(token);
  };

  return (
    <div className={styles.panel}>
      <PanelSection number={TEXTS.format.number} title={TEXTS.format.title} hint={TEXTS.format.hint}>
        <FormatCards label={TEXTS.format.title} value={document.format} onChange={onFormatChange} />
      </PanelSection>

      <PanelSection number={TEXTS.theme.number} title={TEXTS.theme.title} hint={TEXTS.theme.hint}>
        <PaletteCards
          label={TEXTS.theme.title}
          value={paletteChoice}
          lockedPlan={palettePlan}
          onChange={handlePalette}
          onLocked={() => access.requestUpgrade('colorPalettes')}
        />
      </PanelSection>

      <PanelSection number={TEXTS.background.number} title={TEXTS.background.title}>
        <ColorTokenField
          label={TEXTS.background.label}
          value={document.background}
          palette={palette}
          tokens={designTokens.BACKGROUND_TOKENS}
          onChange={handleBackground}
        />
      </PanelSection>

      <PanelSection number={TEXTS.colors.number} title={TEXTS.colors.title}>
        <ColorReplaceFields />
      </PanelSection>

      <PanelSection number={TEXTS.layout.number} title={TEXTS.layout.title}>
        <div className={styles.actions}>
          <button type="button" className={styles.action} onClick={handleSaveTemplate}>
            <span className={styles.actionTitle}>
              {TEXTS.actions.saveTemplate}
              {templatePlan && <ProMark plan={templatePlan} />}
            </span>
            <span className={styles.actionHint}>{TEXTS.actions.saveTemplateHint}</span>
          </button>
          {templateNotice && (
            <p className={styles.notice} role="status">
              {templateNotice}
            </p>
          )}
          <button type="button" className={styles.action} onClick={onReset}>
            <span className={styles.actionTitle}>{TEXTS.actions.reset}</span>
            <span className={styles.actionHint}>{TEXTS.actions.resetHint}</span>
          </button>
          <button type="button" className={styles.actionDanger} onClick={onRestart}>
            <span className={styles.actionTitle}>{TEXTS.actions.restart}</span>
            <span className={styles.actionHint}>{TEXTS.actions.restartHint}</span>
          </button>
        </div>
      </PanelSection>

      <details className={styles.help}>
        <summary className={styles.helpSummary}>{TEXTS.help}</summary>
        <ul className={styles.helpList}>
          {TEXTS.helpItems.map((item) => (
            <li key={item} className={styles.helpItem}>
              {item}
            </li>
          ))}
        </ul>
      </details>
    </div>
  );
};

export { DesignPanel };
