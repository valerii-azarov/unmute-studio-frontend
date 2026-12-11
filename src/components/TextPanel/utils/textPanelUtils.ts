const MARKUP_SIGNS = /[*~]/g;

const stripMarkup = (text: string) => text.replace(MARKUP_SIGNS, '');

const textPanelUtils = {
  stripMarkup,
};

export { textPanelUtils };
