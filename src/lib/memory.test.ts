import { describe, expect, it } from 'vitest';

import { isDue, queueOf, readCards, remember, strengthOf } from './memory';

const NOW = new Date('2026-03-04T10:00:00');
const card = (id: string, dueAt: string | null, gap = 3) => ({ id, front: id, back: id, dueAt, gap, ease: 2.5 });

describe('remembering', () => {
  it('waits longer each time a card is known', () => {
    let memory = { gap: 0, ease: 2.5 };
    const gaps = Array.from({ length: 4 }, () => (memory = remember(memory, 'good', NOW)).gap);
    expect(gaps).toEqual([2, 5, 13, 33]);
  });

  it('starts again after one that was forgotten, and goes slower from there', () => {
    const memory = remember({ gap: 30, ease: 2.5 }, 'again', NOW);
    expect(memory).toEqual({ gap: 0, ease: 2.3, dueAt: NOW.toISOString() });
    expect(remember(memory, 'good', NOW).gap).toBe(2);
  });

  it('never stands still, and never goes past two years', () => {
    expect(remember({ gap: 1, ease: 1.3 }, 'hard', NOW).gap).toBe(2);
    expect(remember({ gap: 700, ease: 2.5 }, 'easy', NOW)).toMatchObject({ gap: 730, ease: 2.65 });
    expect(remember({ gap: 5, ease: 1.3 }, 'hard', NOW).ease).toBe(1.3);
  });

  it('counts the whole of today as due', () => {
    expect(isDue({ dueAt: '2026-03-04T22:00:00' }, NOW)).toBe(true);
    expect(isDue({ dueAt: '2026-03-05T01:00:00' }, NOW)).toBe(false);
    expect(isDue({ dueAt: null }, NOW)).toBe(false);
  });

  it('puts the most overdue first and the new ones last', () => {
    const cards = [
      card('new', null, 0),
      card('later', '2026-04-01T00:00:00'),
      card('today', '2026-03-04T08:00:00'),
      card('late', '2026-02-01T00:00:00'),
    ];
    expect(queueOf(cards, NOW).map(({ id }) => id)).toEqual(['late', 'today', 'new']);
    expect(cards.map(strengthOf)).toEqual(['fresh', 'learning', 'learning', 'learning']);
  });
});

describe('pasted cards', () => {
  it('are read from lines or from a spreadsheet', () => {
    expect(readCards('hola ; hello\n\nadiós\tbye; see you\nno back ;\nشكرا ؛ thanks')).toEqual([
      { front: 'hola', back: 'hello' },
      { front: 'adiós', back: 'bye; see you' },
      { front: 'شكرا', back: 'thanks' },
    ]);
  });
});
