import { useState } from 'react';
import { exportConfig, type ExportResolution } from '../../config/exportConfig';
import { ui } from '../../content/ui';
import type { PlanFeature } from '../../subscription/planTypes';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import type { Size } from '../../utils/exportUtils';
import type { ExportKind } from '../../utils/stageExportUtils';
import { Dialog } from '../Dialog/Dialog';
import { DialogCloseButton } from '../DialogCloseButton/DialogCloseButton';
import { ProMark } from '../ProMark/ProMark';
import { exportDialogUtils } from './utils/exportDialogUtils';
import styles from './ExportDialog.module.scss';

const TEXTS = ui.exportDialog;
const FORMAT_TEXTS = ui.editorActions.formats;
const PAGE_NUMBER_LENGTH = 2;

type ExportSettings = {
  kind: ExportKind;
  resolution: ExportResolution;
};

type ExportRequest = ExportSettings & {
  pages: number[];
};

type ExportDialogProps = {
  pageCount: number;
  initialPages: number[];
  settings: ExportSettings;
  size: Size;
  onExport: (request: ExportRequest) => void;
  onClose: () => void;
};

type OptionCard = {
  key: string;
  label: string;
  hint: string;
  isActive: boolean;
  feature: PlanFeature | undefined;
  onSelect: () => void;
};

const formatPageNumber = (index: number) => String(index + 1).padStart(PAGE_NUMBER_LENGTH, '0');

const ExportDialog = ({ pageCount, initialPages, settings, size, onExport, onClose }: ExportDialogProps) => {
  const access = usePlanAccess();
  const [pages, setPages] = useState(initialPages);
  const [kind, setKind] = useState(settings.kind);
  const [resolution, setResolution] = useState(settings.resolution);
  const allPages = exportDialogUtils.getAllPages(pageCount);
  const isAllPages = pages.length === pageCount;
  const summary = exportDialogUtils.getSummary({ kind, resolution, pageCount: pages.length, size });
  const isZip = kind !== 'pdf' && pages.length > 1;

  const isLocked = (feature: PlanFeature | undefined) => Boolean(feature && !access.can(feature));

  const select = (feature: PlanFeature | undefined, apply: () => void) => {
    if (feature && isLocked(feature)) return access.requestUpgrade(feature);
    apply();
  };

  const kindCards: OptionCard[] = exportConfig.kinds.map((value) => ({
    key: value,
    label: FORMAT_TEXTS[value].label,
    hint: FORMAT_TEXTS[value].hint,
    isActive: value === kind,
    feature: exportConfig.kindFeatures[value],
    onSelect: () => setKind(value),
  }));

  const resolutionCards: OptionCard[] = exportConfig.resolutions.map((value) => {
    const { width } = exportDialogUtils.getResolutionSize(size, value);
    return {
      key: value,
      label: TEXTS.resolutions[value].label,
      hint: `${width} px · ${TEXTS.resolutions[value].hint}`,
      isActive: value === resolution,
      feature: exportConfig.resolutionFeatures[value],
      onSelect: () => setResolution(value),
    };
  });

  const renderCard = (card: OptionCard) => {
    const isCardLocked = isLocked(card.feature);
    const lockedPlan = card.feature && isCardLocked ? access.getRequiredPlan(card.feature) : null;

    return (
      <button
        key={card.key}
        type="button"
        role="radio"
        aria-checked={card.isActive}
        className={card.isActive ? styles.cardActive : styles.card}
        data-locked={isCardLocked}
        onClick={() => select(card.feature, card.onSelect)}
      >
        <span className={styles.cardHead}>
          <span className={styles.cardLabel}>{card.label}</span>
          {lockedPlan && <ProMark plan={lockedPlan} />}
        </span>
        <span className={styles.cardHint}>{card.hint}</span>
      </button>
    );
  };

  const handleSubmit = () => onExport({ pages, kind, resolution });

  return (
    <Dialog eyebrow={TEXTS.eyebrow} title={TEXTS.title} onClose={onClose}>
      <div className={styles.body}>
        {pageCount > 1 && (
          <section className={styles.section}>
            <span className={styles.sectionTitle}>{TEXTS.pages}</span>
            <div className={styles.pages}>
              <button
                type="button"
                className={isAllPages ? styles.pageActive : styles.page}
                aria-pressed={isAllPages}
                onClick={() => setPages(allPages)}
              >
                {TEXTS.allPages}
              </button>
              {allPages.map((index) => (
                <button
                  key={index}
                  type="button"
                  className={pages.includes(index) ? styles.pageActive : styles.page}
                  aria-pressed={pages.includes(index)}
                  aria-label={`${TEXTS.pageLabel} ${index + 1}`}
                  onClick={() => setPages((current) => exportDialogUtils.togglePage(current, index))}
                >
                  {formatPageNumber(index)}
                </button>
              ))}
            </div>
          </section>
        )}
        <section className={styles.section}>
          <span className={styles.sectionTitle}>{TEXTS.format}</span>
          <div className={styles.formats} role="radiogroup" aria-label={TEXTS.format}>
            {kindCards.map(renderCard)}
          </div>
        </section>
        <section className={styles.section}>
          <span className={styles.sectionTitle}>{TEXTS.resolution}</span>
          <div className={styles.resolutions} role="radiogroup" aria-label={TEXTS.resolution}>
            {resolutionCards.map(renderCard)}
          </div>
        </section>
        <p className={styles.summary}>
          {summary}
          {isZip && <span className={styles.zipNote}>{TEXTS.zipNote}</span>}
        </p>
        <div className={styles.buttons}>
          <DialogCloseButton className={styles.cancel}>{TEXTS.cancel}</DialogCloseButton>
          <button type="button" className={styles.submit} onClick={handleSubmit}>
            {TEXTS.submit}
          </button>
        </div>
      </div>
    </Dialog>
  );
};

export { ExportDialog, type ExportRequest, type ExportSettings };
