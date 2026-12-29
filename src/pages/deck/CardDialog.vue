<script setup lang="ts">
import { ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';

import { type Card, decksApi } from '@/api/decks';
import { AppAlert, AppButton, AppDialog, AppField, AppTextarea } from '@/components/ui';
import { useDeckChange } from '@/composables/useDecks';

type Props = { card: Card };

const { card } = defineProps<Props>();
const isOpen = defineModel<boolean>('open', { required: true });

const { t } = useI18n();
const front = ref('');
const back = ref('');
const { mutate: save, isPending, isError, reset } = useDeckChange(decksApi.editCard);
const handleSave = () => {
  const sides = { front: front.value.trim(), back: back.value.trim() };
  if (sides.front && sides.back) save({ id: card.id, ...sides }, { onSuccess: () => (isOpen.value = false) });
};
watch(
  isOpen,
  (opened) => {
    if (!opened) return;
    reset();
    front.value = card.front;
    back.value = card.back;
  },
  { immediate: true },
);
</script>

<template>
  <AppDialog v-model:open="isOpen" :title="t('card.edit')">
    <form class="flex flex-col gap-4" @submit.prevent="handleSave">
      <AppAlert v-if="isError" tone="danger">{{ t('common.failed') }}</AppAlert>
      <AppField v-slot="control" is-required :label="t('card.front')">
        <AppTextarea v-model="front" v-bind="control" required maxlength="300" dir="auto" />
      </AppField>
      <AppField v-slot="control" is-required :label="t('card.back')">
        <AppTextarea v-model="back" v-bind="control" required maxlength="600" dir="auto" />
      </AppField>
      <AppButton type="submit" size="lg" :is-loading="isPending">{{ t('common.save') }}</AppButton>
    </form>
  </AppDialog>
</template>
