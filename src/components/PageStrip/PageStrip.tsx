import { Fragment, useEffect, useRef, type ReactNode } from 'react';
import { ui } from '../../content/ui';
import { pageUtils } from '../../design/pageUtils';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { ProMark } from '../ProMark/ProMark';
import { pageStripUtils } from './utils/pageStripUtils';
import styles from './PageStrip.module.scss';

type PageAction = {
  key: string;
  group: number;
  label: string;
  icon: ReactNode;
  isDisabled: boolean;
  onClick: () => void;
};

type PageStripProps = {
  thumbnails: string[];
  onDownloadPage: () => void;
};

const PageStrip = ({ thumbnails, onDownloadPage }: PageStripProps) => {
  const { document, pageIndex, pageCount, setPageIndex, addPage, duplicatePage, removePage, movePage } = useDesign();
  const pagesRef = useRef<HTMLDivElement>(null);
  const texts = ui.freeMode.pages;
  const pages = Array.from({ length: pageCount }, (_, index) => index);
  const access = usePlanAccess();
  const canAdd = pageUtils.canAddPage(document);
  const isPlanLimit = canAdd && pageCount >= access.pageLimit;
  const pageFeature = access.getPageFeature(pageCount);
  const pagePlan = access.getRequiredPlan(pageFeature);

  const handleAddPage = () => {
    if (isPlanLimit) access.requestUpgrade(pageFeature);
    else addPage();
  };

  const handleDuplicatePage = () => {
    if (isPlanLimit) access.requestUpgrade(pageFeature);
    else duplicatePage();
  };

  const hasPages = pageCount > 1;
  const actions: PageAction[] = [
    {
      key: 'left',
      group: 0,
      label: texts.moveLeft,
      icon: <path d="M14 6 8 12l6 6" />,
      isDisabled: pageIndex === 0,
      onClick: () => movePage(pageIndex - 1),
    },
    {
      key: 'right',
      group: 0,
      label: texts.moveRight,
      icon: <path d="m10 6 6 6-6 6" />,
      isDisabled: pageIndex === pageCount - 1,
      onClick: () => movePage(pageIndex + 1),
    },
    {
      key: 'duplicate',
      group: 1,
      label: texts.duplicate,
      icon: (
        <>
          <rect x="8" y="8" width="12" height="12" rx="2" />
          <path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
        </>
      ),
      isDisabled: !canAdd,
      onClick: handleDuplicatePage,
    },
    {
      key: 'remove',
      group: 1,
      label: texts.remove,
      icon: <path d="M5 7h14M10 7V5h4v2M7 7l1 13h8l1-13" />,
      isDisabled: !hasPages,
      onClick: removePage,
    },
    {
      key: 'download',
      group: 2,
      label: texts.download,
      icon: <path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19h14" />,
      isDisabled: false,
      onClick: onDownloadPage,
    },
  ];
  const visibleActions = hasPages ? actions : actions.filter((action) => action.key === 'duplicate');
  const counter = `${pageStripUtils.formatCount(pageCount)} / ${pageStripUtils.formatCount(access.pageLimit)}`;

  useEffect(() => {
    const active = pagesRef.current?.querySelector('[aria-current="true"]');
    active?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [pageIndex, pageCount]);

  return (
    <div className={styles.strip} data-format={document.format} aria-label={texts.label} role="group">
      <div className={styles.counter} title={texts.counter}>
        <span className={styles.counterLabel}>{texts.label}</span>
        <span className={styles.counterValue}>{counter}</span>
      </div>
      <div ref={pagesRef} className={styles.pages}>
        {pages.map((index) => (
          <button
            key={index}
            type="button"
            className={styles.page}
            aria-label={`${texts.page} ${index + 1}`}
            aria-current={index === pageIndex}
            onClick={() => setPageIndex(index)}
          >
            <span className={styles.thumb}>
              {thumbnails[index] && <img className={styles.thumbnail} src={thumbnails[index]} alt="" />}
            </span>
            <span className={styles.number}>{pageStripUtils.formatCount(index + 1)}</span>
          </button>
        ))}
        {canAdd && (
          <button type="button" className={styles.add} aria-label={texts.add} title={texts.add} onClick={handleAddPage}>
            <span className={styles.addTile}>
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 5v14M5 12h14" />
              </svg>
              {isPlanLimit && <ProMark plan={pagePlan} className={styles.pro} />}
            </span>
            <span className={styles.number}>{texts.addShort}</span>
          </button>
        )}
      </div>
      <div className={styles.actions}>
        {visibleActions.map((action, index) => (
          <Fragment key={action.key}>
            {index > 0 && visibleActions[index - 1].group !== action.group && (
              <span className={styles.divider} aria-hidden="true" />
            )}
            <button
              type="button"
              className={styles.action}
              aria-label={action.label}
              title={action.label}
              disabled={action.isDisabled}
              onClick={action.onClick}
            >
              <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
                {action.icon}
              </svg>
            </button>
          </Fragment>
        ))}
      </div>
    </div>
  );
};

export { PageStrip };
