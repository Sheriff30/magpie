<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

import type { Card } from '@/api/decks';
import { strengthOf } from '@/lib/memory';

type Props = { cards: readonly Card[] };

const { cards } = defineProps<Props>();

const PARTS = [
  { key: 'known', fill: 'bg-accent' },
  { key: 'learning', fill: 'bg-chart-3' },
  { key: 'fresh', fill: 'bg-border-strong/50' },
] as const;

const { t } = useI18n();
const parts = computed(() =>
  PARTS.map((part) => ({ ...part, count: cards.filter((card) => strengthOf(card) === part.key).length })),
);
</script>

<template>
  <div class="flex flex-col gap-2">
    <div aria-hidden="true" class="flex h-2 gap-0.5 overflow-hidden rounded-full bg-surface-sunken">
      <span
        v-for="{ key, fill, count } in parts"
        :key="key"
        :class="fill"
        class="transition-all"
        :style="{ flexGrow: count }"
      />
    </div>
    <ul class="flex flex-wrap gap-x-4 text-xs text-fg-muted">
      <li v-for="{ key, fill, count } in parts" :key="key" class="flex items-center gap-1.5">
        <span aria-hidden="true" class="size-2 rounded-full" :class="fill" />
        {{ t(`strength.${key}`, { count }) }}
      </li>
    </ul>
  </div>
</template>
