import { fireEvent, screen, waitFor } from '@testing-library/vue';
import axe from 'axe-core';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Card } from '@/api/decks';
import { renderApp } from '@/testing/renderApp';

vi.mock('@/api/auth', () => ({
  authApi: {
    watch: async (onChange: (user: object) => void) =>
      onChange({ id: '7', email: 'lina@example.com', name: 'Lina', isGuest: false }),
  },
}));
const api = vi.hoisted(() => ({ list: vi.fn(), schedule: vi.fn(), addCards: vi.fn() }));
vi.mock('@/api/decks', () => ({ decksApi: api }));

const card = (front: string): Card => ({
  id: front,
  front,
  back: `${front} in English`,
  dueAt: '2026-01-01T00:00:00Z',
  gap: 4,
  ease: 2.5,
});

beforeEach(() => {
  api.list.mockResolvedValue([{ id: 'd1', name: 'Spanish', isShared: false, cards: [card('uno'), card('dos')] }]);
  api.schedule.mockResolvedValue(undefined);
});

const key = (name: string) => fireEvent.keyDown(document.body, { key: name });

describe('studying', () => {
  it('goes through the cards from the keyboard, and brings back the one that wasn’t known', async () => {
    const { container } = await renderApp('/app/decks/d1/study');
    await screen.findByRole('button', { name: 'Show the answer' });
    const { violations } = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
    expect(violations.map(({ id, nodes }) => [id, nodes[0]?.html])).toEqual([]);

    // An answer can't be graded before it is seen.
    await key('3');
    expect(api.schedule).not.toHaveBeenCalled();
    await key(' ');
    expect(await screen.findByRole('button', { name: 'Good 10 days' })).toBe(document.activeElement);
    await key('1');
    await key(' ');
    await key('3');
    await key(' ');
    await key('4');
    expect(await screen.findByText('Done for now')).toBeTruthy();
    expect(api.schedule.mock.calls.map(([saved]) => [(saved as Card).id, (saved as Card).gap])).toEqual([
      ['uno', 0],
      ['dos', 10],
      ['uno', 5],
    ]);
  });

  it('adds a pasted list', async () => {
    api.addCards.mockResolvedValue(undefined);
    await renderApp('/app/decks/d1');
    await fireEvent.click(await screen.findByRole('button', { name: 'Paste many at once' }));
    await fireEvent.update(screen.getByLabelText('One card on each line'), 'tres ; three\ncuatro ; four\nbroken line');
    await fireEvent.click(await screen.findByRole('button', { name: 'Add 2 cards' }));
    await waitFor(() =>
      expect(api.addCards).toHaveBeenCalledWith(
        {
          deck: 'd1',
          cards: [
            { front: 'tres', back: 'three' },
            { front: 'cuatro', back: 'four' },
          ],
        },
        expect.anything(),
      ),
    );
  });
});
