import { useMutation, useQuery, useQueryClient } from '@tanstack/vue-query';
import { computed, type MaybeRefOrGetter, toValue } from 'vue';

import { decksApi } from '@/api/decks';

const KEY = ['decks'] as const;

export const useDecks = () => useQuery({ queryKey: KEY, queryFn: decksApi.list });

/** One of them; undefined while they load, null when there is no such deck for this person. */
export function useDeck(id: MaybeRefOrGetter<string>) {
  const { data, isError, refetch } = useDecks();
  const deck = computed(() => data.value && (data.value.find((each) => each.id === toValue(id)) ?? null));
  return { deck, isError, refetch };
}

/** A change to the decks. It is done once the page shows it. */
export function useDeckChange<TInput, TResult>(change: (input: TInput) => Promise<TResult>) {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: change, onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }) });
}
