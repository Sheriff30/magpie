import type { Card, Sides } from '@/api/decks';

/** How it went, from "no idea" to "without thinking". */
export const GRADES = ['again', 'hard', 'good', 'easy'] as const;
export type Grade = (typeof GRADES)[number];
export type Memory = Pick<Card, 'dueAt' | 'gap' | 'ease'>;

const DAY_MS = 24 * 60 * 60 * 1000;
const MIN_EASE = 1.3;
const MAX_EASE = 4;
const LONGEST_GAP = 365 * 2;

/** What a new card gets the first time, in days. */
const FIRST = { again: 0, hard: 1, good: 2, easy: 5 } as const;
/** What each answer does to the gap, and to how fast it grows from then on. */
const NEXT = {
  hard: { by: () => 1.2, ease: -0.15 },
  good: { by: (ease: number) => ease, ease: 0 },
  easy: { by: (ease: number) => ease * 1.4, ease: 0.15 },
};

/**
 * When a card comes back. The gap grows by its ease each time it is known, so it returns just before it would be
 * forgotten; one that wasn't known starts again, and grows more slowly after that.
 */
export const remember = ({ gap, ease }: Pick<Memory, 'gap' | 'ease'>, grade: Grade, now: Date): Memory => {
  const settle = (days: number, nextEase: number): Memory => ({
    gap: days,
    ease: Math.min(MAX_EASE, Math.max(MIN_EASE, Math.round(nextEase * 100) / 100)),
    dueAt: new Date(now.getTime() + days * DAY_MS).toISOString(),
  });
  if (grade === 'again') return settle(0, ease - 0.2);
  if (gap < 1) return settle(FIRST[grade], ease + NEXT[grade].ease);
  // Always at least a day later than last time.
  return settle(
    Math.min(LONGEST_GAP, Math.max(gap + 1, Math.round(gap * NEXT[grade].by(ease)))),
    ease + NEXT[grade].ease,
  );
};

/** Due by the end of today, by the reader's clock: there is no sense in coming back at ten past four. */
export const isDue = ({ dueAt }: Pick<Card, 'dueAt'>, now: Date) => {
  const end = new Date(now);
  end.setHours(23, 59, 59, 999);
  return dueAt !== null && new Date(dueAt) <= end;
};

const NEW_AT_A_TIME = 10;

/** What to study now: everything due, the longest overdue first, then a few that are new. */
export const queueOf = (cards: readonly Card[], now: Date): Card[] => [
  ...cards.filter((card) => isDue(card, now)).sort((a, b) => (a.dueAt ?? '').localeCompare(b.dueAt ?? '')),
  ...cards
    .filter(({ dueAt }) => dueAt === null)
    .slice(-NEW_AT_A_TIME)
    .reverse(),
];

/** Known well (three weeks apart or more), on the way, or not seen yet. */
export const strengthOf = ({ dueAt, gap }: Memory) => (dueAt === null ? 'fresh' : gap >= 21 ? 'known' : 'learning');

const LIMITS = { front: 300, back: 600 };

/** Cards from pasted lines: "front ; back", or two columns copied from a spreadsheet. */
export const readCards = (text: string): Sides[] =>
  text.split('\n').flatMap((line) => {
    const [front = '', ...rest] = line.split(line.includes('\t') ? '\t' : /[;؛]/);
    const [a, b] = [front.trim(), rest.join(' ').trim()];
    return a && b ? [{ front: a.slice(0, LIMITS.front), back: b.slice(0, LIMITS.back) }] : [];
  });
