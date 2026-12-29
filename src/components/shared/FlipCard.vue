<script setup lang="ts">
type Props = { front: string; back: string; isFlipped: boolean };

const { front, back, isFlipped } = defineProps<Props>();
</script>

<template>
  <div class="flip-scene">
    <div class="relative size-full flip-card" :class="isFlipped && 'is-flipped'">
      <div
        class="absolute inset-0 flex items-center justify-center overflow-y-auto rounded-lg border border-border bg-surface p-6 flip-side"
      >
        <p dir="auto" class="text-3xl font-semibold text-balance break-words text-fg">{{ front }}</p>
      </div>
      <!-- Not there for a screen reader until it is turned over. -->
      <div
        :aria-hidden="!isFlipped"
        class="absolute inset-0 flex flip-back flex-col items-center justify-center gap-2 overflow-y-auto rounded-lg bg-accent p-6 text-accent-fg flip-side"
      >
        <p dir="auto" class="opacity-90">{{ front }}</p>
        <p dir="auto" class="text-3xl font-semibold text-balance break-words">{{ back }}</p>
      </div>
    </div>
  </div>
</template>
