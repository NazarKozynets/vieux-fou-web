import { getLocale, type Locale } from '../i18n/locale';

const formatters = {
  uk: new Intl.NumberFormat('uk-UA'),
  en: new Intl.NumberFormat('en-GB'),
};
export const money = (value: number, locale: Locale = getLocale()): string =>
  `${formatters[locale].format(value)} ₴`;
