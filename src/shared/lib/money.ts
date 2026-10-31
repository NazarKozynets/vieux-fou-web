const currencyFormatter = new Intl.NumberFormat('ru-RU');
export const money = (value: number): string => `${currencyFormatter.format(value)} ₴`;
