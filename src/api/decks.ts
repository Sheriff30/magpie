import { supabase } from './supabase';

export type Card = {
  id: string;
  front: string;
  back: string;
  /** When it comes back; null for one nobody has seen yet. */
  dueAt: string | null;
  /** The gap that led there, in days. */
  gap: number;
  /** How much the gap grows each time. */
  ease: number;
};
export type Deck = { id: string; name: string; isShared: boolean; cards: Card[] };
export type Sides = Pick<Card, 'front' | 'back'>;
export type SharedDeck = { id: string; name: string; isMine: boolean; cards: Sides[] };

const COLUMNS = 'id, name, is_shared, cards (id, front, back, due_at, gap, ease)' as const;

export const decksApi = {
  async list(): Promise<Deck[]> {
    const { data, error } = await (
      await supabase()
    )
      .from('decks')
      .select(COLUMNS)
      .order('created_at')
      .order('created_at', { referencedTable: 'cards', ascending: false });
    if (error) throw error;
    return data.map(({ is_shared: isShared, cards, ...deck }) => ({
      ...deck,
      isShared,
      cards: cards.map(({ due_at: dueAt, ...card }) => ({ ...card, dueAt })),
    }));
  },

  async create(name: string): Promise<string> {
    const { data, error } = await (await supabase()).from('decks').insert({ name }).select('id').single();
    if (error) throw error;
    return data.id;
  },

  async update({ id, name, isShared: is_shared }: Pick<Deck, 'id' | 'name' | 'isShared'>): Promise<void> {
    const { error } = await (await supabase()).from('decks').update({ name, is_shared }).eq('id', id);
    if (error) throw error;
  },

  async remove(id: string): Promise<void> {
    const { error } = await (await supabase()).from('decks').delete().eq('id', id);
    if (error) throw error;
  },

  async addCards({ deck: deck_id, cards }: { deck: string; cards: Sides[] }): Promise<void> {
    const { error } = await (
      await supabase()
    )
      .from('cards')
      .insert(cards.map(({ front, back }) => ({ deck_id, front, back })));
    if (error) throw error;
  },

  async editCard({ id, front, back }: Sides & { id: string }): Promise<void> {
    const { error } = await (await supabase()).from('cards').update({ front, back }).eq('id', id);
    if (error) throw error;
  },

  async removeCard(id: string): Promise<void> {
    const { error } = await (await supabase()).from('cards').delete().eq('id', id);
    if (error) throw error;
  },

  /** Puts a card back in its box until it is due again. */
  async schedule({ id, dueAt: due_at, gap, ease }: Pick<Card, 'id' | 'dueAt' | 'gap' | 'ease'>): Promise<void> {
    const { error } = await (await supabase()).from('cards').update({ due_at, gap, ease }).eq('id', id);
    if (error) throw error;
  },

  async shared(deck: string): Promise<SharedDeck | null> {
    const { data, error } = await (await supabase()).rpc('get_shared', { deck });
    // Not even shaped like one.
    if (error?.code === '22P02') return null;
    if (error) throw error;
    return data as SharedDeck | null;
  },

  async copy(deck: string): Promise<string> {
    const { data, error } = await (await supabase()).rpc('copy_shared', { deck });
    if (error) throw error;
    return data;
  },
};
