<script setup lang="ts">
import { X } from '@lucide/vue';
import { useQueryClient } from '@tanstack/vue-query';
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { onBeforeRouteLeave, RouterLink, useRoute } from 'vue-router';

import { type Card, decksApi } from '@/api/decks';
import FlipCard from '@/components/shared/FlipCard.vue';
import LoadFailed from '@/components/shared/LoadFailed.vue';
import { AppButton, AppEmpty, AppSkeleton } from '@/components/ui';
import { useDeck } from '@/composables/useDecks';
import { useTitle } from '@/composables/useTitle';
import { useToast } from '@/composables/useToast';
import { type Grade, GRADES, queueOf, remember } from '@/lib/memory';

import StudyDone from './StudyDone.vue';

const { t } = useI18n();
const { toast } = useToast();
const queryClient = useQueryClient();
const id = String(useRoute().params.id);
const { deck, isError, refetch } = useDeck(id);
useTitle(() => deck.value?.name ?? t('study.title'));

/** The cards still to go, as they were when the session began. One that wasn't known goes to the end. */
const queue = ref<Card[]>();
const total = ref(0);
const known = ref(0);
const isFlipped = ref(false);
const current = computed(() => queue.value?.[0]);
const previews = computed(() => {
  const card = current.value;
  return card && GRADES.map((grade) => ({ grade, gap: remember(card, grade, new Date()).gap }));
});
watch(
  deck,
  (now) => {
    if (!now || queue.value) return;
    queue.value = queueOf(now.cards, new Date());
    total.value = queue.value.length;
  },
  { immediate: true },
);

const answers = useTemplateRef('answers');
const handleFlip = async () => {
  isFlipped.value = true;
  await nextTick();
  answers.value?.querySelector<HTMLElement>('[data-grade="good"]')?.focus();
};
const handleGrade = (grade: Grade) => {
  const [card, ...rest] = queue.value ?? [];
  if (!card || !isFlipped.value) return;
  const memory = remember(card, grade, new Date());
  isFlipped.value = false;
  queue.value = grade === 'again' ? [...rest, { ...card, ...memory }] : rest;
  if (grade !== 'again') known.value += 1;
  // The next card doesn't wait for this one to be saved.
  decksApi.schedule({ id: card.id, ...memory }).catch(() => toast(t('study.failed'), 'danger'));
};

const handleKey = (event: KeyboardEvent) => {
  if (event.target instanceof HTMLButtonElement && (event.key === ' ' || event.key === 'Enter')) return;
  const grade = GRADES[Number(event.key) - 1];
  if (event.key === ' ' && !isFlipped.value) {
    event.preventDefault();
    void handleFlip();
  } else if (grade) handleGrade(grade);
};
onMounted(() => document.addEventListener('keydown', handleKey));
onBeforeUnmount(() => document.removeEventListener('keydown', handleKey));
onBeforeRouteLeave(() => void queryClient.invalidateQueries({ queryKey: ['decks'] }));
</script>

<template>
  <div class="mx-auto flex w-full max-w-xl flex-col gap-6">
    <LoadFailed v-if="isError" @retry="refetch()" />
    <AppEmpty v-else-if="deck === null" :title="t('deck.goneTitle')" :description="t('deck.goneText')" />
    <AppSkeleton v-else-if="!deck || !queue" class="h-96 rounded-lg" />
    <StudyDone v-else-if="!current" :deck="deck" :known="known" />
    <template v-else>
      <header class="flex items-center gap-4">
        <h1 class="sr-only">{{ t('study.of', { name: deck.name }) }}</h1>
        <div
          role="progressbar"
          :aria-label="t('study.progress')"
          :aria-valuenow="known"
          aria-valuemin="0"
          :aria-valuemax="total"
          class="h-2.5 grow overflow-hidden rounded-full bg-surface-sunken"
        >
          <span
            class="block h-full rounded-full bg-accent transition-[width] duration-500"
            :style="{ width: `${(known / total) * 100}%` }"
          />
        </div>
        <span class="text-sm text-fg-muted tabular-nums">{{ t('study.left', { count: queue.length }) }}</span>
        <AppButton as-child variant="ghost" size="icon">
          <RouterLink :to="{ name: 'deck', params: { id } }" :aria-label="t('study.stop')"
            ><X aria-hidden="true"
          /></RouterLink>
        </AppButton>
      </header>
      <div class="pile relative mx-3 my-2 h-72 sm:h-80" aria-live="polite">
        <FlipCard
          :key="`${current.id}${known}${queue.length}`"
          :front="current.front"
          :back="current.back"
          :is-flipped="isFlipped"
          class="relative size-full"
        />
      </div>
      <div class="min-h-24">
        <AppButton v-if="!isFlipped" size="lg" class="h-12 w-full text-md" @click="handleFlip">{{
          t('study.show')
        }}</AppButton>
        <div v-else ref="answers" class="grid grid-cols-4 gap-2">
          <button
            v-for="{ grade, gap } in previews"
            :key="grade"
            type="button"
            :data-grade="grade"
            class="flex h-16 cursor-pointer flex-col items-center justify-center rounded-md border border-border-strong bg-surface text-fg focus-ring transition-transform hover:bg-hover active:scale-95"
            @click="handleGrade(grade)"
          >
            <span class="text-md font-semibold">{{ t(`grade.${grade}`) }}</span>
            <span class="text-xs text-fg-muted">{{ gap ? t('grade.days', gap) : t('grade.soon') }}</span>
          </button>
        </div>
        <p class="mt-3 text-center text-sm text-fg-muted max-md:hidden">
          {{ t(isFlipped ? 'study.keysGrade' : 'study.keysFlip') }}
        </p>
      </div>
    </template>
  </div>
</template>
