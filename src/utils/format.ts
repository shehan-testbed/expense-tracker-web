const currency = import.meta.env.VITE_CURRENCY || 'USD';

const money = new Intl.NumberFormat(undefined, { style: 'currency', currency });
const compactMoney = new Intl.NumberFormat(undefined, {
  style: 'currency',
  currency,
  notation: 'compact',
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

export const formatMoney = (amount: number): string => money.format(amount);
export const formatCompactMoney = (amount: number): string => compactMoney.format(amount);

// Dates from the API are calendar dates, so format them in UTC to avoid shifting a day.
const formatUtc = (isoDate: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(
    new Date(`${isoDate}T00:00:00Z`),
  );

export const formatDate = (date: string): string =>
  formatUtc(date, { day: 'numeric', month: 'short', year: 'numeric' });
export const formatMonth = (month: string): string =>
  formatUtc(`${month}-01`, { month: 'long', year: 'numeric' });
export const formatShortMonth = (month: string): string =>
  formatUtc(`${month}-01`, { month: 'short' });
