import type { Locale } from '../data/repository';
import offer from './pairOffer.json';

export type Currency = keyof typeof offer.prices;
export type Week = { title: string; intro: string; steps: string[]; say: string; reflection: string };
export type Receipt = {
  reference: string;
  currency: Currency;
  state: 'pending' | 'paid' | 'declined' | 'cancelled' | 'expired' | 'refunded';
  amount: number;
  created: number;
  paid: number | null;
  delivered: number | null;
  refunded: number | null;
  accessUntil: number | null;
  paymentUntil: number;
  refundUntil: number | null;
  available: boolean;
  refundable: boolean;
  issue: 'download' | 'billing' | null;
};
export type Action =
  | { type: 'start'; currency: Currency }
  | { type: 'claim'; locale: Locale }
  | { type: 'status' | 'received' | 'refund' }
  | { type: 'simulate'; outcome: 'paid' | 'cancelled' | 'declined' | 'lost' }
  | { type: 'issue'; kind: 'download' | 'billing' };

export function newCode() {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join(
    '',
  );
}

export function validCode(value: string) {
  return /^[a-f0-9]{32}$/.test(value);
}

function bodyFor(action: Action) {
  switch (action.type) {
    case 'start':
      return {
        currency: action.currency,
        amount: offer.prices[action.currency],
        sku: offer.sku,
        terms: offer.terms,
        agree: true,
      };
    case 'simulate':
      return { outcome: action.outcome };
    case 'issue':
      return { kind: action.kind };
    case 'claim':
      return { locale: action.locale };
    case 'refund':
      return { confirm: true };
    default:
      return {};
  }
}

function stringField(s: unknown) {
  return typeof s === 'string' && s.length > 0 && s.length <= 600;
}
export function validWeeks(data: unknown): data is Week[] {
  return (
    Array.isArray(data) &&
    data.length === 4 &&
    data.every(
      (w) =>
        w &&
        stringField(w.title) &&
        stringField(w.intro) &&
        Array.isArray(w.steps) &&
        w.steps.length === 3 &&
        w.steps.every(stringField) &&
        stringField(w.say) &&
        stringField(w.reflection),
    )
  );
}
export function validReceipt(value: unknown): value is Receipt {
  if (!value || typeof value !== 'object') return false;
  const r = value as Receipt & { sku: string; terms: string };
  return (
    typeof r.reference === 'string' &&
    /^TEST-[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(r.reference) &&
    r.sku === offer.sku &&
    r.terms === offer.terms &&
    (r.currency === 'MYR' || r.currency === 'SGD') &&
    r.amount === offer.prices[r.currency] &&
    ['pending', 'paid', 'declined', 'cancelled', 'expired', 'refunded'].includes(r.state) &&
    Number.isSafeInteger(r.created) &&
    r.created > 0 &&
    r.created < 8640000000000000 - offer.retentionDays * 86400000 &&
    r.paymentUntil === r.created + offer.paymentMinutes * 60000 &&
    [r.paid, r.delivered, r.refunded, r.refundUntil, r.accessUntil].every(
      (n) => n === null || Number.isSafeInteger(n),
    ) &&
    (r.paid !== null) === (r.state === 'paid' || r.state === 'refunded') &&
    (r.refunded !== null) === (r.state === 'refunded') &&
    (r.paid === null
      ? r.delivered === null && r.accessUntil === null && r.refundUntil === null && r.issue === null
      : r.paid >= r.created &&
        r.paid < r.paymentUntil &&
        r.accessUntil === r.paid + offer.claimDays * 86400000 &&
        r.refundUntil === r.paid + offer.refundDays * 86400000 &&
        (r.refunded === null || (r.refunded >= r.paid && r.refunded < r.refundUntil)) &&
        (r.delivered === null ||
          (r.delivered >= r.paid &&
            r.delivered < r.accessUntil &&
            (r.refunded === null || r.delivered <= r.refunded)))) &&
    typeof r.available === 'boolean' &&
    typeof r.refundable === 'boolean' &&
    (!r.available || r.state === 'paid') &&
    (!r.refundable || r.available) &&
    [null, 'download', 'billing'].includes(r.issue)
  );
}

export function acceptsAction(r: Receipt, action: Action) {
  switch (action.type) {
    case 'start':
      return r.currency === action.currency;
    case 'simulate':
      return r.state === action.outcome;
    case 'refund':
      return r.state === 'refunded';
    case 'received':
      return r.available && r.delivered !== null;
    case 'claim':
      return r.available;
    case 'issue':
      return r.issue === action.kind;
    case 'status':
      return true;
  }
}

export function money(currency: Currency) {
  return currency + ' ' + (offer.prices[currency] / 100).toFixed(2);
}

// Only the explicitly selected transaction fields leave this device. No chart or document is accepted.
export async function orderRequest(
  code: string,
  action: Action,
  signal: AbortSignal,
): Promise<{ receipt: Receipt; weeks?: Week[] }> {
  if (!validCode(code) || !__PAIR_REHEARSAL__ || location.hostname !== '127.0.0.1') throw Error('invalid');
  const res = await fetch('/order-lab/' + action.type, {
    method: 'POST',
    mode: 'same-origin',
    cache: 'no-store',
    redirect: 'error',
    // A no-referrer POST yields Origin: null in WebKit and Firefox. Send only
    // the site's origin on this same-origin, no-redirect request, never a page URL.
    referrerPolicy: 'origin',
    credentials: 'omit',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, ...bodyFor(action) }),
    signal,
  });
  const value: unknown = await res.json();
  if (res.status >= 500) throw Error('uncertain');
  if (!res.ok) {
    const reason = value && typeof value === 'object' && 'error' in value ? value.error : null;
    throw Error(
      reason === 'paused' || reason === 'missing' || reason === 'unavailable' ? reason : 'uncertain',
    );
  }
  if (action.type === 'claim') {
    const data = value as { receipt?: unknown; weeks?: unknown };
    if (!validReceipt(data?.receipt) || !acceptsAction(data.receipt, action) || !validWeeks(data.weeks))
      throw Error('uncertain');
    return { receipt: data.receipt, weeks: data.weeks };
  }
  if (!validReceipt(value) || !acceptsAction(value, action)) throw Error('uncertain');
  return { receipt: value };
}
