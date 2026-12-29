<script setup lang="ts">
import { useQuery } from '@tanstack/vue-query';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import { decksApi } from '@/api/decks';
import AppLogo from '@/components/shared/AppLogo.vue';
import FlipCard from '@/components/shared/FlipCard.vue';
import LanguageToggle from '@/components/shared/LanguageToggle.vue';
import LoadFailed from '@/components/shared/LoadFailed.vue';
import ThemeToggle from '@/components/shared/ThemeToggle.vue';
import { AppButton, AppEmpty, AppSkeleton } from '@/components/ui';
import { useDeckChange } from '@/composables/useDecks';
import { useTitle } from '@/composables/useTitle';
import { useToast } from '@/composables/useToast';
import { useSessionStore } from '@/stores/session';

const { t } = useI18n();
const { toast } = useToast();
const route = useRoute();
const router = useRouter();
const session = useSessionStore();
void session.ready();
const id = String(route.params.id);
const {
  data: deck,
  isPending,
  isError,
  refetch,
} = useQuery({ queryKey: ['shared', id], queryFn: () => decksApi.shared(id) });
useTitle(() => deck.value?.name ?? t('shared.title'));
const flipped = ref(new Set<number>());
const cards = computed(() => deck.value?.cards ?? []);

const { mutate: copy, isPending: isCopying } = useDeckChange(decksApi.copy);
const handleTake = () => {
  if (!session.user) return router.push({ name: 'sign-up', query: { next: route.fullPath } });
  copy(id, {
    onSuccess: (made) => void router.push({ name: 'deck', params: { id: made } }),
    onError: () => toast(t('common.failed'), 'danger'),
  });
};
const handleFlip = (index: number) => {
  if (!flipped.value.delete(index)) flipped.value.add(index);
};
</script>

<template>
  <div class="mx-auto flex min-h-dvh max-w-5xl flex-col px-4">
    <header class="flex items-center justify-between py-4">
      <RouterLink :to="{ name: 'landing' }" class="rounded-md focus-ring"><AppLogo /></RouterLink>
      <div class="flex items-center gap-1">
        <LanguageToggle />
        <ThemeToggle />
      </div>
    </header>
    <main class="flex grow flex-col gap-8 py-8">
      <LoadFailed v-if="isError" @retry="refetch()" />
      <AppSkeleton v-else-if="isPending" class="h-80 rounded-lg" />
      <AppEmpty v-else-if="!deck" :title="t('deck.goneTitle')" :description="t('shared.goneText')" />
      <template v-else>
        <div class="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 class="text-3xl font-semibold break-words text-fg">
              <bdi>{{ deck.name }}</bdi>
            </h1>
            <p class="text-fg-muted">{{ t('decks.cards', cards.length) }}. {{ t('shared.hint') }}</p>
          </div>
          <AppButton v-if="deck.isMine" as-child size="lg">
            <RouterLink :to="{ name: 'deck', params: { id } }">{{ t('shared.mine') }}</RouterLink>
          </AppButton>
          <AppButton v-else size="lg" :is-loading="isCopying" @click="handleTake">{{ t('shared.take') }}</AppButton>
        </div>
        <ul class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <li v-for="(card, index) in cards" :key="index" class="h-44">
            <button
              type="button"
              class="block size-full cursor-pointer rounded-lg focus-ring"
              :aria-pressed="flipped.has(index)"
              @click="handleFlip(index)"
            >
              <FlipCard
                :front="card.front"
                :back="card.back"
                :is-flipped="flipped.has(index)"
                class="size-full [&_p]:text-xl!"
              />
            </button>
          </li>
        </ul>
      </template>
    </main>
  </div>
</template>
