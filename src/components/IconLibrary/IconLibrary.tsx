import { useState } from 'react';
import { ui } from '../../content/ui';
import { designTokens } from '../../design/designTokens';
import { elementFactory } from '../../design/elementFactory';
import { iconCatalog } from '../../design/iconCatalog';
import { ICON_GROUPS } from '../../design/iconIds';
import type { IconGroup, IconId } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { usePlanAccess } from '../../hooks/usePlanAccess';
import { IconGlyph } from '../IconGlyph/IconGlyph';
import { ProMark } from '../ProMark/ProMark';
import { iconLibraryUtils } from './utils/iconLibraryUtils';
import styles from './IconLibrary.module.scss';

const TEXTS = ui.freeMode.icons;

const IconLibrary = () => {
  const { document, addElement } = useDesign();
  const access = usePlanAccess();
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState<IconGroup>(ICON_GROUPS[0]);
  const palette = designTokens.getPalette(document);
  const libraryPlan = access.can('iconLibrary') ? null : access.getRequiredPlan('iconLibrary');
  const isSearching = query.trim().length > 0;
  const tileStyle = { background: palette.bg, color: palette.fg };

  const groups = ICON_GROUPS.map((id) => ({ id, label: TEXTS.groups[id], isActive: !isSearching && id === group }));
  const icons = iconLibraryUtils.findIcons(query, group).map((icon) => ({
    icon,
    label: TEXTS.names[icon],
    lockedPlan: iconCatalog.isFree(icon) ? null : libraryPlan,
  }));

  const handleGroup = (id: IconGroup) => {
    setGroup(id);
    setQuery('');
  };

  const handleIcon = (icon: IconId, isLocked: boolean) => {
    if (isLocked) return access.requestUpgrade('iconLibrary');

    addElement(elementFactory.createIcon(icon, document).element);
  };

  return (
    <div className={styles.library}>
      <input
        type="search"
        className={styles.search}
        value={query}
        placeholder={TEXTS.search}
        aria-label={TEXTS.search}
        enterKeyHint="search"
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className={styles.groups} role="tablist" aria-label={TEXTS.title}>
        {groups.map(({ id, label, isActive }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={isActive ? styles.groupActive : styles.group}
            onClick={() => handleGroup(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {icons.length === 0 && <p className={styles.empty}>{TEXTS.empty}</p>}
      <div className={styles.grid}>
        {icons.map(({ icon, label, lockedPlan }) => (
          <button
            key={icon}
            type="button"
            className={styles.tile}
            style={tileStyle}
            data-locked={lockedPlan !== null}
            aria-label={label}
            title={label}
            onClick={() => handleIcon(icon, lockedPlan !== null)}
          >
            <IconGlyph node={iconCatalog.ICON_NODES[icon]} className={styles.glyph} />
            {lockedPlan && <ProMark plan={lockedPlan} className={styles.pro} />}
          </button>
        ))}
      </div>
    </div>
  );
};

export { IconLibrary };
