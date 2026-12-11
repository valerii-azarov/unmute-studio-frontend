import { designTokens } from '../../design/designTokens';
import { useDesign } from '../../hooks/useDesign';
import { ElementProperties } from '../ElementProperties/ElementProperties';
import { SelectionProperties } from '../SelectionProperties/SelectionProperties';

const SelectionPanel = () => {
  const { document, selected, selection, select, updateElement, duplicateElements, removeElements } = useDesign();

  if (selection.length > 1) return <SelectionProperties selection={selection} onDone={() => select(null)} />;

  if (!selected) return null;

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
};

export { SelectionPanel };
