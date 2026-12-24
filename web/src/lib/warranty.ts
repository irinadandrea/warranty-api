export type Warranty = {
  id: string;
  productName: string;
  purchaseDate: string;
  expiresAt: string;
  receiptImage: string | null;
};

export type Status = 'soon' | 'ok' | 'expired';

const DAY = 86_400_000;
export const SOON_DAYS = 30;

/** Fecha local de hoy como AAAA-MM-DD. */
export function today(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** La API guarda instantes; acá trabajamos solo con el día. */
export const toDay = (iso: string) => iso.slice(0, 10);

const utc = (day: string) => Date.parse(`${day}T00:00:00Z`);

export const daysBetween = (from: string, to: string) =>
  Math.round((utc(to) - utc(from)) / DAY);

/** Suma meses sin pasarse de mes: 31/01 + 1 mes = 28/02. */
export function addMonths(day: string, months: number): string {
  const [y, m, d] = day.split('-').map(Number);
  const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 1 + months, Math.min(d, lastDay)))
    .toISOString()
    .slice(0, 10);
}

export const addDays = (day: string, days: number) =>
  new Date(utc(day) + days * DAY).toISOString().slice(0, 10);

/** El día del vencimiento todavía cuenta como vigente. */
export function statusOf(expires: string, now = today()): Status {
  const left = daysBetween(now, expires);
  if (left < 0) return 'expired';
  return left <= SOON_DAYS ? 'soon' : 'ok';
}

/** Parte del plazo que ya pasó, entre 0 y 1. */
export function elapsed(purchase: string, expires: string, now = today()) {
  const total = daysBetween(purchase, expires);
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, daysBetween(purchase, now) / total));
}

export const formatDay = (day: string) => day.split('-').reverse().join('/');

export function timeLeft(expires: string, now = today()): string {
  const left = daysBetween(now, expires);
  if (left === 0) return 'Vence hoy';
  const n = Math.abs(left);
  const amount =
    n < 60 ? `${n} ${n === 1 ? 'día' : 'días'}` : `${Math.floor(n / 30.44)} meses`;
  if (left < 0) return `Venció hace ${amount}`;
  return n === 1 ? 'Queda 1 día' : `Quedan ${amount}`;
}
