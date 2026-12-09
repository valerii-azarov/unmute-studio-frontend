import { TEMPLATE_IDS } from '../content/ids';
import type { TemplateId } from '../content/types';

const toTwoDigits = (value: number) => String(value).padStart(2, '0');

const getTemplateNumber = (template: TemplateId) => toTwoDigits(TEMPLATE_IDS.indexOf(template) + 1);

const numberUtils = {
  toTwoDigits,
  getTemplateNumber,
};

export { numberUtils };
