const TENS = 100;
const UNITS = 10;
const TEENS_START = 11;
const TEENS_END = 14;
const FEW_START = 2;
const FEW_END = 4;

type PluralForms = readonly string[];

const getFormIndex = (count: number) => {
  const tens = count % TENS;
  const units = count % UNITS;
  if (tens >= TEENS_START && tens <= TEENS_END) return 2;
  if (units === 1) return 0;
  if (units >= FEW_START && units <= FEW_END) return 1;
  return 2;
};

const formatCount = (count: number, forms: PluralForms) => `${count} ${forms[getFormIndex(count)]}`;

const pluralUtils = {
  formatCount,
};

export { pluralUtils, type PluralForms };
