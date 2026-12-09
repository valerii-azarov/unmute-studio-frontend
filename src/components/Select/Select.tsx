import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react';
import { selectUtils } from './utils/selectUtils';
import styles from './Select.module.scss';

type SelectOption<T extends string> = {
  value: T;
  label: string;
  description?: string;
};

type SelectProps<T extends string> = {
  label: string;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
};

const Select = <T extends string>({ label, value, options, onChange }: SelectProps<T>) => {
  const id = useId();
  const labelId = `${id}-label`;
  const listId = `${id}-list`;
  const rootRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const selectedIndex = Math.max(
    0,
    options.findIndex((option) => option.value === value),
  );
  const [active, setActive] = useState(selectedIndex);
  const selected = options[selectedIndex];

  useEffect(() => {
    if (!isOpen) return;

    const onPointerDown = (event: PointerEvent) => {
      const isInside = event.target instanceof Node && rootRef.current?.contains(event.target);
      if (!isInside) setIsOpen(false);
    };

    document.addEventListener('pointerdown', onPointerDown);

    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [isOpen]);

  const open = () => {
    setActive(selectedIndex);
    setIsOpen(true);
  };

  const choose = (index: number) => {
    onChange(options[index].value);
    setIsOpen(false);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'Tab') {
      setIsOpen(false);
      return;
    }

    if (event.key === 'Escape') {
      if (!isOpen) return;
      event.preventDefault();
      setIsOpen(false);
      return;
    }

    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      if (isOpen) choose(active);
      else open();
      return;
    }

    const next = selectUtils.getNextIndex(event.key, active, options.length - 1);
    if (next === null) return;

    event.preventDefault();
    if (!isOpen) open();
    else setActive(next);
  };

  return (
    <div className={styles.field} ref={rootRef}>
      <span className={styles.label} id={labelId}>
        {label}
      </span>
      <button
        type="button"
        role="combobox"
        className={isOpen ? styles.triggerOpen : styles.trigger}
        aria-labelledby={labelId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listId}
        aria-activedescendant={isOpen ? `${id}-option-${active}` : undefined}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        onKeyDown={onKeyDown}
      >
        <span className={styles.value}>{selected?.label}</span>
        <svg className={styles.chevron} viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <ul className={styles.list} id={listId} role="listbox" aria-labelledby={labelId}>
          {options.map((option, index) => {
            const isSelected = index === selectedIndex;
            const optionClass = index === active ? styles.optionActive : styles.option;

            return (
              <li
                key={option.value}
                id={`${id}-option-${index}`}
                role="option"
                aria-selected={isSelected}
                className={optionClass}
                onPointerEnter={() => setActive(index)}
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => choose(index)}
              >
                <span className={styles.optionText}>
                  <span className={isSelected ? styles.optionLabelSelected : styles.optionLabel}>{option.label}</span>
                  {option.description && <span className={styles.optionDescription}>{option.description}</span>}
                </span>
                {isSelected && (
                  <svg className={styles.check} viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export { Select };
