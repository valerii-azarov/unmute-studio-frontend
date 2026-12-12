import { useState } from 'react';
import { createPortal } from 'react-dom';
import { ui } from '../../content/ui';
import type { ImageElement } from '../../design/types';
import { useAuth } from '../../hooks/useAuth';
import { useCompareHold } from '../../hooks/useCompareHold';
import { usePhotoEditor } from '../../hooks/usePhotoEditor';
import { PHOTO_TABS } from '../../photo/photoPresets';
import type { Histogram } from '../../photo/photoHistogramUtils';
import type { PhotoEdits } from '../../photo/photoTypes';
import { photoEditUtils } from '../../photo/photoEditUtils';
import { PhotoAdjustments } from '../PhotoAdjustments/PhotoAdjustments';
import { PhotoCropTools } from '../PhotoCropTools/PhotoCropTools';
import { PhotoCurveTools } from '../PhotoCurveTools/PhotoCurveTools';
import { PhotoDecorTools } from '../PhotoDecorTools/PhotoDecorTools';
import { PhotoEffectTools } from '../PhotoEffectTools/PhotoEffectTools';
import { PhotoFilterTools } from '../PhotoFilterTools/PhotoFilterTools';
import { EditorHeader } from '../EditorHeader/EditorHeader';
import { PhotoFxTools } from '../PhotoFxTools/PhotoFxTools';
import { PhotoRetouchTools } from '../PhotoRetouchTools/PhotoRetouchTools';
import { PhotoGradingTools } from '../PhotoGradingTools/PhotoGradingTools';
import { PhotoHslTools } from '../PhotoHslTools/PhotoHslTools';
import { PhotoMaskTools } from '../PhotoMaskTools/PhotoMaskTools';
import { PhotoPreview } from '../PhotoPreview/PhotoPreview';
import { PhotoShortcuts } from '../PhotoShortcuts/PhotoShortcuts';
import { PhotoStyleTools } from '../PhotoStyleTools/PhotoStyleTools';
import { PhotoToningTools } from '../PhotoToningTools/PhotoToningTools';
import { HudFrame } from '../HudFrame/HudFrame';
import { ProMark } from '../ProMark/ProMark';
import styles from './PhotoEditor.module.scss';

const formatNumber = (index: number) => String(index + 1).padStart(2, '0');

type PhotoEditorProps = {
  element: ImageElement;
  onDone: (edits: PhotoEdits | undefined) => void;
  onCancel: () => void;
};

const PhotoEditor = ({ element, onDone, onCancel }: PhotoEditorProps) => {
  const editor = usePhotoEditor({ element, onDone, onCancel });
  const compareHandlers = useCompareHold(editor.setIsComparing);
  const texts = ui.photoEditor;
  const { image, edits, tab } = editor;
  const { user } = useAuth();
  const [histogram, setHistogram] = useState<Histogram | null>(null);
  const isCropping = tab === 'crop' && !editor.isComparing;
  const isCurvesTab = tab === 'curves';
  const editedRegion = tab === 'effects' && !editor.isComparing ? editor.activeRegion : null;
  const pickColor = tab === 'grading' && editor.grading.isPicking ? editor.grading.pickColor : undefined;
  const isLensFocus = tab === 'fx' && !editor.isComparing && edits.fx.focusMode === 'lens';
  const editedFocus = isLensFocus ? editor.fx : null;
  const editedRetouch = tab === 'retouch' && !editor.isComparing ? editor.retouch : null;
  const editedMasks = tab === 'masks' && !editor.isComparing ? editor.masks : null;
  const style = photoEditUtils.getStyle(edits);
  const hasStyle = photoEditUtils.hasColorWork(edits);
  const uid = user?.uid ?? null;
  const tabIndex = PHOTO_TABS.indexOf(tab);
  const tabNumber = formatNumber(tabIndex);
  const tabCounter = `${tabNumber} / ${formatNumber(PHOTO_TABS.length - 1)} — ${texts.tabs[tab]}`;
  const imageSize = image ? `${image.naturalWidth} × ${image.naturalHeight}` : null;

  const renderControls = () => {
    switch (tab) {
      case 'crop':
        return (
          <PhotoCropTools
            aspect={edits.aspect}
            straighten={edits.straighten}
            onAspectChange={editor.changeAspect}
            onStraightenChange={editor.changeStraighten}
            onStraightenCommit={editor.commitStraighten}
            onTurn={editor.turn}
            onFlip={editor.flip}
            onReset={editor.resetCrop}
          />
        );
      case 'filters':
        return image ? (
          <>
            <PhotoFilterTools
              image={image}
              filter={edits.filter}
              onSelect={editor.selectFilter}
              onStrengthChange={editor.changeFilterStrength}
              onStrengthReset={editor.resetFilterStrength}
              onCommit={editor.commit}
            />
            <PhotoStyleTools uid={uid} image={image} style={style} canSave={hasStyle} onApply={editor.applyStyle} />
          </>
        ) : null;
      case 'effects':
        return (
          <>
            <PhotoEffectTools
              effects={edits.effects}
              regions={edits.regions}
              activeRegionId={editor.activeRegionId}
              onDuotoneSelect={editor.selectDuotone}
              onOverlaySelect={editor.selectOverlay}
              onEffectChange={editor.changeEffect}
              onRegionAdd={editor.addRegion}
              onRegionSelect={editor.setActiveRegionId}
              onRegionChange={editor.changeRegion}
              onRegionRemove={editor.removeRegion}
              onCommit={editor.commit}
            />
            <PhotoDecorTools
              decor={edits.decor}
              onChange={editor.changeDecor}
              onReset={editor.resetDecor}
              onColorChange={editor.changeDecorColor}
              onCommit={editor.commit}
            />
          </>
        );
      case 'curves':
        return (
          <PhotoCurveTools
            curves={edits.curves}
            levels={edits.levels}
            histogram={histogram}
            onCurveChange={editor.changeCurve}
            onCurveReset={editor.resetCurve}
            onLevelChange={editor.changeLevel}
            onLevelReset={editor.resetLevel}
            onCommit={editor.commit}
          />
        );
      case 'hsl':
        return (
          <PhotoHslTools
            hsl={edits.hsl}
            onChange={editor.changeHsl}
            onCommit={editor.commit}
            onReset={editor.resetHsl}
          />
        );
      case 'toning':
        return (
          <PhotoToningTools
            toning={edits.toning}
            onHueChange={editor.changeToningHue}
            onSaturationChange={editor.changeToningSaturation}
            onBalanceChange={editor.changeToningBalance}
            onCommit={editor.commit}
          />
        );
      case 'masks':
        return <PhotoMaskTools masks={editor.masks} />;
      case 'grading':
        return <PhotoGradingTools tools={editor.grading} />;
      case 'fx':
        return <PhotoFxTools tools={editor.fx} />;
      case 'retouch':
        return <PhotoRetouchTools tools={editor.retouch} />;
      default:
        return (
          <PhotoAdjustments
            group={tab}
            adjustments={edits.adjustments}
            onChange={editor.changeAdjustment}
            onCommit={editor.commit}
            onReset={editor.resetAdjustment}
          />
        );
    }
  };

  return createPortal(
    <div className={styles.editor} role="dialog" aria-modal="true" aria-label={texts.label}>
      <header className={styles.header}>
        <EditorHeader title={texts.index} note={tabCounter} backLabel={texts.cancel} onBack={onCancel} />
        <div className={styles.end}>
          <div className={styles.history}>
            <button
              type="button"
              className={styles.iconButton}
              disabled={!editor.canUndo}
              onClick={editor.undo}
              aria-label={texts.undo}
              title={texts.undo}
            >
              <svg className={styles.historyIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M9 14 4 9l5-5" />
                <path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
              </svg>
            </button>
            <button
              type="button"
              className={styles.iconButton}
              disabled={!editor.canRedo}
              onClick={editor.redo}
              aria-label={texts.redo}
              title={texts.redo}
            >
              <svg className={styles.historyIcon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="m15 14 5-5-5-5" />
                <path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" />
              </svg>
            </button>
          </div>
          <button type="button" className={styles.done} onClick={editor.done} disabled={!image} aria-label={texts.done}>
            <svg className={styles.doneIcon} viewBox="0 0 24 24" aria-hidden="true">
              <path d="m5 12.5 4.5 4.5L19 7.5" />
            </svg>
            <span className={styles.doneText}>{texts.done}</span>
          </button>
        </div>
      </header>

      <div className={styles.stage}>
        <HudFrame className={styles.stageFrame} />
        <span className={styles.stageCaption}>{tabCounter}</span>
        {imageSize && <span className={styles.stageSize}>{imageSize}</span>}
        {image ? (
          <PhotoPreview
            image={image}
            edits={edits}
            isCropping={isCropping}
            isOriginal={editor.isComparing}
            isSplit={editor.isSplitView}
            cropRatio={editor.cropRatio}
            onCropPreview={editor.changeCrop}
            onCropCommit={editor.commit}
            onHistogram={isCurvesTab ? setHistogram : undefined}
            elementWidth={element.width}
            region={editedRegion}
            onRegionPreview={editor.previewRegion}
            onRegionCommit={editor.commit}
            masks={editedMasks}
            onPickColor={pickColor}
            focus={editedFocus}
            retouch={editedRetouch}
          />
        ) : (
          <p className={styles.loading}>{texts.loading}</p>
        )}
      </div>

      <div className={styles.toolbar}>
        <button type="button" className={styles.tool} title={texts.compareHint} {...compareHandlers}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <rect x="3" y="4" width="18" height="16" rx="2" />
            <path d="M12 2v20" />
          </svg>
          {texts.compare}
        </button>
        <button
          type="button"
          className={styles.tool}
          aria-pressed={editor.isSplitView}
          title={texts.split.hint}
          onClick={editor.toggleSplitView}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3v18M8 8l-4 4 4 4M16 8l4 4-4 4" />
          </svg>
          {texts.split.button}
        </button>
        <span className={styles.divider} aria-hidden="true" />
        <button type="button" className={styles.tool} onClick={editor.applyAuto} disabled={!image}>
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1" />
            <circle cx="12" cy="12" r="3" />
          </svg>
          {texts.auto}
        </button>
        <button
          type="button"
          className={styles.tool}
          aria-label={texts.resetAll}
          title={texts.resetAll}
          onClick={editor.resetAll}
        >
          <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5" />
          </svg>
          <span className={styles.toolTextWide}>{texts.resetAll}</span>
        </button>
        <span className={styles.divider} aria-hidden="true" />
        <PhotoShortcuts
          isOpen={editor.isShortcutsOpen}
          onToggle={editor.toggleShortcuts}
          onClose={editor.closeShortcuts}
        />
      </div>

      <div className={styles.panel}>
        <div className={styles.tabs} role="tablist" aria-label={texts.label}>
          {PHOTO_TABS.map((item) => (
            <button
              key={item}
              type="button"
              role="tab"
              className={styles.tab}
              aria-selected={tab === item}
              onClick={(event) => {
                editor.chooseTab(item);
                event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
              }}
            >
              <span className={styles.tabNumber}>{formatNumber(PHOTO_TABS.indexOf(item))}</span>
              <span className={styles.tabName}>{texts.tabs[item]}</span>
              {!editor.canUseTab(item) && <ProMark plan={editor.getTabPlan(item)} className={styles.tabMark} />}
            </button>
          ))}
        </div>
        <div className={styles.controls} role="tabpanel">
          <h3 className={styles.controlsHead}>
            <span className={styles.controlsNumber}>{tabNumber}</span>
            <span className={styles.controlsDash} aria-hidden="true" />
            <span className={styles.controlsTitle}>{texts.tabs[tab]}</span>
          </h3>
          {renderControls()}
        </div>
      </div>
    </div>,
    document.body,
  );
};

export { PhotoEditor };
