<script setup lang="ts">
import { computed, nextTick, ref, useTemplateRef } from 'vue';
import { useI18n } from 'vue-i18n';

import { decksApi } from '@/api/decks';
import { AppButton, AppCard, AppField, AppInput, AppTextarea } from '@/components/ui';
import { useDeckChange } from '@/composables/useDecks';
import { useToast } from '@/composables/useToast';
import { readCards } from '@/lib/memory';

type Props = { deck: string };

const { deck } = defineProps<Props>();

const { t } = useI18n();
const { toast } = useToast();
const form = useTemplateRef('form');
const isMany = ref(false);
const front = ref('');
const back = ref('');
const pasted = ref('');
const cards = computed(() =>
  isMany.value
    ? readCards(pasted.value)
    : front.value.trim() && back.value.trim()
      ? [{ front: front.value.trim(), back: back.value.trim() }]
      : [],
);
const { mutate: add, isPending } = useDeckChange(decksApi.addCards);

const handleAdd = () => {
  if (!cards.value.length) return;
  add(
    { deck, cards: cards.value },
    {
      onSuccess: () => {
        toast(t('card.added', cards.value.length));
        front.value = back.value = pasted.value = '';
        // Ready for the next one.
        void nextTick(() => form.value?.querySelector<HTMLElement>('input, textarea')?.focus());
      },
      onError: () => toast(t('common.failed'), 'danger'),
    },
  );
};
</script>

<template>
  <AppCard>
    <form ref="form" class="flex flex-col gap-4" @submit.prevent="handleAdd">
      <h2 class="text-md font-semibold text-fg">{{ t(isMany ? 'card.addMany' : 'card.add') }}</h2>
      <AppField v-if="isMany" v-slot="control" :label="t('card.pasted')" :hint="t('card.pastedHint')">
        <AppTextarea v-model="pasted" v-bind="control" dir="auto" class="h-40" />
      </AppField>
      <template v-else>
        <AppField v-slot="control" is-required :label="t('card.front')">
          <AppInput v-model="front" v-bind="control" required maxlength="300" dir="auto" autocomplete="off" />
        </AppField>
        <AppField v-slot="control" is-required :label="t('card.back')">
          <AppInput v-model="back" v-bind="control" required maxlength="600" dir="auto" autocomplete="off" />
        </AppField>
      </template>
      <AppButton type="submit" :is-loading="isPending" :is-disabled="isMany && !cards.length">
        {{ isMany ? t('card.addCount', cards.length) : t('card.addOne') }}
      </AppButton>
      <button
        type="button"
        class="cursor-pointer self-center rounded-sm text-sm text-fg-muted underline underline-offset-4 focus-ring hover:text-fg"
        @click="isMany = !isMany"
      >
        {{ t(isMany ? 'card.toOne' : 'card.toMany') }}
      </button>
    </form>
  </AppCard>
</template>
