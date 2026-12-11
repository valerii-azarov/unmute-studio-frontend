import { ui } from '../../../content/ui';
import { iconCatalog } from '../../../design/iconCatalog';
import { ICON_IDS } from '../../../design/iconIds';
import type { IconGroup, IconId } from '../../../design/types';

const normalize = (text: string) => text.trim().toLocaleLowerCase('uk');

const findIcons = (query: string, group: IconGroup): IconId[] => {
  const search = normalize(query);
  if (!search) return iconCatalog.GROUP_ICONS[group];

  return ICON_IDS.filter((icon) => {
    return normalize(ui.freeMode.icons.names[icon]).includes(search) || normalize(icon).includes(search);
  });
};

const iconLibraryUtils = {
  findIcons,
};

export { iconLibraryUtils };
