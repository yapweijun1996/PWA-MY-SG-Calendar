import type { Locale } from '../data/repository';
import type { CalendarKind, ReviewedBirth } from './birthCalendar';
import { tr } from './common';
import type { RecordInput } from './privateInput';

export type BirthDraft = {
  city: string;
  date: string;
  kind: CalendarKind;
  time: string;
  known: boolean | null;
  solar: boolean;
};
export type Member = { birth: ReviewedBirth; sample: boolean };
export type Slot = 0 | 1;
export type PairInputs = {
  members: [Member | null, Member | null];
  slot: Slot | null;
  draft: BirthDraft | null;
  policy: number;
};

// Compare only filled fields. Lunar digits cannot be compared to civil dates.
function matchesDraft(draft: BirthDraft, { city, data }: RecordInput) {
  if (draft.city && draft.city !== city) return false;
  const parts = draft.date.split('-');
  if (parts.some(Boolean)) {
    if (draft.kind !== 'civil' || parts.length > 3) return false;
    const target = data.date.split('-');
    if (parts.some((part, i) => part && part !== target[i])) return false;
  }
  if (draft.known === null) return true;
  if (draft.known !== (data.minute !== null)) return false;
  if (draft.solar !== (data.longitude !== null)) return false;
  if (!draft.time) return true;
  return Number(draft.time.slice(0, 2)) * 60 + Number(draft.time.slice(3)) === data.minute;
}

export function confirmDraftLoad(
  locale: Locale,
  draft: BirthDraft | null,
  initial: RecordInput | null,
  incoming: RecordInput,
): boolean {
  if (!draft || matchesDraft(draft, incoming) || (initial && matchesDraft(draft, initial))) return true;
  return window.confirm(
    tr(
      locale,
      '载入后会替换正在填写的出生资料。继续吗？',
      'Replace the birth details you are editing with this record?',
      'Gantikan butiran kelahiran yang sedang diisi dengan rekod ini?',
      'நீங்கள் உள்ளிடும் பிறப்பு விவரங்களுக்குப் பதிலாக இந்தப் பதிவைப் பயன்படுத்தவா?',
    ),
  );
}

// Owned by the open chart dialog. No draft, passphrase or unlocked profile
// list ever crosses a close, pagehide or reload boundary.
export function blankPair(): PairInputs {
  return { members: [null, null], slot: null, draft: null, policy: 0 };
}

export function leavePair(input: PairInputs): PairInputs {
  const [left, right] = input.members;
  if (!left?.sample && !right?.sample) return input;
  return {
    ...blankPair(),
    members: [left?.sample ? null : left, right?.sample ? null : right],
  };
}
