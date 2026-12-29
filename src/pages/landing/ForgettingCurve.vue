<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

const [WIDTH, HEIGHT, TOP] = [1000, 300, 24];
/** The reviews, in days; each one makes forgetting slower. */
const REVIEWS = [0, 2, 7, 20, 50];
const LAST = 90;
const across = (day: number) => Math.sqrt(day / LAST) * WIDTH;
const down = (share: number) => TOP + (1 - share) * (HEIGHT - TOP);

const { t } = useI18n();
const decay = (from: number, until: number, half: number) =>
  Array.from({ length: 41 }, (_, step) => {
    // Even steps across the drawing, where the first days take the most room.
    const day = (Math.sqrt(from) + ((Math.sqrt(until) - Math.sqrt(from)) * step) / 40) ** 2;
    return `${across(day).toFixed(1)} ${down(0.5 ** ((day - from) / half)).toFixed(1)}`;
  }).join('L');
const alone = `M${decay(0, LAST, 3)}`;
const helped = computed(() => {
  const parts = REVIEWS.map((day, index) => decay(day, REVIEWS[index + 1] ?? LAST, 5 * 3 ** index));
  return `M${parts.join('L')}`;
});
</script>

<template>
  <figure>
    <svg
      :viewBox="`-10 0 ${WIDTH + 20} ${HEIGHT + 34}`"
      role="img"
      :aria-label="t('landing.curve.label')"
      class="w-full overflow-visible"
    >
      <path :d="`M0 ${HEIGHT}H${WIDTH}`" class="stroke-border" stroke-width="2" />
      <path
        :d="alone"
        fill="none"
        class="stroke-chart-2"
        stroke-width="5"
        stroke-dasharray="2 12"
        stroke-linecap="round"
      />
      <path
        :d="helped"
        pathLength="1"
        fill="none"
        class="curve-draw stroke-accent"
        stroke-width="7"
        stroke-linejoin="round"
      />
      <g v-for="day in REVIEWS" :key="day">
        <circle :cx="across(day)" :cy="TOP" r="11" class="fill-accent stroke-surface" stroke-width="4" />
        <text :x="across(day)" :y="HEIGHT + 28" class="fill-fg-muted text-lg" :text-anchor="day ? 'middle' : 'start'">
          {{ day ? t('grade.days', day) : t('landing.curve.today') }}
        </text>
      </g>
    </svg>
    <figcaption class="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-fg-muted">
      <span class="flex items-center gap-2"
        ><span class="h-1.5 w-7 rounded-full bg-accent" />{{ t('landing.curve.helped') }}</span
      >
      <span class="flex items-center gap-2"
        ><span class="w-7 border-t-4 border-dotted border-chart-2" />{{ t('landing.curve.alone') }}</span
      >
    </figcaption>
  </figure>
</template>
