import { useState } from 'react';
import { ui } from '../../content/ui';
import { colorUtils } from '../../design/colorUtils';
import { designTokens } from '../../design/designTokens';
import type { ColorToken } from '../../design/types';
import { useDesign } from '../../hooks/useDesign';
import { ColorTokenField } from '../ColorTokenField/ColorTokenField';
import styles from './ColorReplaceFields.module.scss';

const ColorReplaceFields = () => {
  const { document, replaceColor } = useDesign();
  const [from, setFrom] = useState<ColorToken | null>(null);
  const [to, setTo] = useState<ColorToken | null>(null);
  const texts = ui.freeMode.recolor;
  const palette = designTokens.PALETTES[document.theme];
  const usedTokens = colorUtils.getUsedTokens(document);
  const source = from && usedTokens.includes(from) ? from : null;
  const canApply = source !== null && to !== null && source !== to;

  const handleApply = () => {
    if (!source || !to) return;

    replaceColor({ from: source, to });
    setFrom(to);
  };

  return (
    <section className={styles.group} aria-label={texts.title}>
      <h3 className={styles.title}>{texts.title}</h3>
      <ColorTokenField
        label={texts.from}
        value={source}
        palette={palette}
        tokens={usedTokens}
        onChange={(token) => setFrom(token)}
      />
      <ColorTokenField label={texts.to} value={to} palette={palette} onChange={(token) => setTo(token)} />
      <button type="button" className={styles.apply} disabled={!canApply} onClick={handleApply}>
        {texts.apply}
      </button>
      <p className={styles.hint}>{texts.hint}</p>
    </section>
  );
};

export { ColorReplaceFields };
