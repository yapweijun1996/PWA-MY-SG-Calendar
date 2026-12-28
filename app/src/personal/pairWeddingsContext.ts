import { branches, cycleName } from '../domain/day-cycle';
import { dayHours } from '../domain/day-hours';

export type WeddingContext = {
  time: string;
  parents: [number | null, number | null, number | null, number | null];
};

export const emptyWeddingContext: WeddingContext = { time: '', parents: [null, null, null, null] };

export function weddingHour(time: string) {
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) return null;
  const hour = Number(time.slice(0, 2));
  const branch = Math.floor((hour + 1) / 2) % 12;
  const clock = (h: number) => String(h % 24).padStart(2, '0');
  const start = branch === 0 ? 23 : 2 * branch - 1;
  return { time, branch, span: clock(start) + ':00–' + clock(start + 1) + ':59' };
}

export function weddingParents({ parents }: WeddingContext) {
  return parents
    .slice(0, 4)
    .flatMap((branch, slot) =>
      branch !== null && Number.isInteger(branch) && branches[branch] ? [{ slot, branch }] : [],
    );
}

export function hasWeddingContext(value?: WeddingContext) {
  return !!value && (!!weddingHour(value.time) || weddingParents(value).length > 0);
}

// The civil date supplies the stem even in late Zi, independently of the natal policy.
export function ceremonyPillar(date: string, hour: NonNullable<ReturnType<typeof weddingHour>>) {
  const period = dayHours(date)?.[hour.branch];
  return period ? cycleName(period.stem, period.branch) : null;
}
