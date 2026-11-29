const EDITABLE_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

const isEditableTarget = (target: EventTarget | null) => {
  return target instanceof Element && Boolean(target.closest(EDITABLE_SELECTOR));
};

const domUtils = {
  isEditableTarget,
};

export { domUtils };
