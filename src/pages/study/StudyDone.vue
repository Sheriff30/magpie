<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { RouterLink } from 'vue-router';

import type { Deck } from '@/api/decks';
import { AppButton } from '@/components/ui';

type Props = { deck: Deck; known: number };

const { deck, known } = defineProps<Props>();
const { t } = useI18n();
</script>

<template>
  <section class="flex flex-col items-center gap-5 py-16 text-center">
    <svg aria-hidden="true" viewBox="0 0 120 120" class="size-28 text-accent">
      <circle cx="60" cy="60" r="56" fill="currentColor" />
      <path
        d="M36 62l17 17 32-36"
        pathLength="1"
        fill="none"
        stroke-width="9"
        stroke-linecap="round"
        stroke-linejoin="round"
        class="done-tick stroke-accent-fg"
      />
    </svg>
    <h1 class="text-3xl font-semibold text-fg">{{ t(known ? 'done.title' : 'done.nothing') }}</h1>
    <p class="max-w-sm text-md text-fg-muted">{{ known ? t('done.text', known) : t('done.rest') }}</p>
    <div class="flex flex-wrap justify-center gap-2">
      <AppButton as-child size="lg">
        <RouterLink :to="{ name: 'decks' }">{{ t('done.decks') }}</RouterLink>
      </AppButton>
      <AppButton as-child size="lg" variant="outline">
        <RouterLink :to="{ name: 'deck', params: { id: deck.id } }">{{ t('done.add') }}</RouterLink>
      </AppButton>
    </div>
  </section>
</template>
