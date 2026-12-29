<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

import FlipCard from '@/components/shared/FlipCard.vue';

const CARDS = [
  { front: 'saudade', meaning: 'saudade' },
  { front: '木漏れ日', meaning: 'komorebi' },
  { front: 'gezellig', meaning: 'gezellig' },
  { front: 'سَمَر', meaning: 'samar' },
  { front: 'sobremesa', meaning: 'sobremesa' },
] as const;

const { t } = useI18n();
const top = ref(0);
const isFlipped = ref(false);
/** The pile from its top card down. */
const pile = computed(() =>
  CARDS.map((card, index) => ({ ...card, place: (index - top.value + CARDS.length) % CARDS.length })),
);

const advance = () => {
  if (isFlipped.value) top.value = (top.value + 1) % CARDS.length;
  isFlipped.value = !isFlipped.value;
};
let timer: ReturnType<typeof setInterval> | undefined;
const stop = () => clearInterval(timer);
onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) timer = setInterval(advance, 1900);
});
onBeforeUnmount(stop);
const handlePress = () => {
  stop();
  advance();
};
</script>

<template>
  <button
    type="button"
    class="relative mx-auto block h-80 w-full max-w-sm cursor-pointer rounded-lg focus-ring sm:h-96"
    :aria-label="t('landing.next')"
    @click="handlePress"
  >
    <span
      v-for="{ front, meaning, place } in pile"
      :key="front"
      class="absolute inset-x-6 inset-y-8 transition-transform duration-500 ease-out"
      :style="{
        zIndex: 9 - place,
        transform: `translateY(${place * -9}px) rotate(${place ? (place % 2 ? 5 : -5) + place : -1.5}deg) scale(${1 - place * 0.03})`,
      }"
    >
      <FlipCard
        :front="front"
        :back="t(`landing.words.${meaning}`)"
        :is-flipped="place === 0 && isFlipped"
        class="size-full"
      />
    </span>
  </button>
</template>
