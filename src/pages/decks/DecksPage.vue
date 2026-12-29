<script setup lang="ts">
import { Layers, Plus } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRouter } from 'vue-router';

import { decksApi } from '@/api/decks';
import LoadFailed from '@/components/shared/LoadFailed.vue';
import PageHeader from '@/components/shared/PageHeader.vue';
import StrengthBar from '@/components/shared/StrengthBar.vue';
import { AppButton, AppDialog, AppEmpty, AppField, AppInput, AppSkeleton } from '@/components/ui';
import { useDeckChange, useDecks } from '@/composables/useDecks';
import { useToast } from '@/composables/useToast';
import { queueOf } from '@/lib/memory';

const { t } = useI18n();
const { toast } = useToast();
const router = useRouter();
const { data, isError, refetch } = useDecks();
const decks = computed(() => data.value?.map((deck) => ({ ...deck, waiting: queueOf(deck.cards, new Date()).length })));

const isAdding = ref(false);
const name = ref('');
const { mutate: create, isPending } = useDeckChange(decksApi.create);
const handleCreate = () => {
  if (!name.value.trim()) return;
  create(name.value.trim(), {
    onSuccess: (id) => void router.push({ name: 'deck', params: { id } }),
    onError: () => toast(t('common.failed'), 'danger'),
  });
};
</script>

<template>
  <div class="flex flex-col gap-8">
    <PageHeader :title="t('nav.decks')" :description="t('decks.text')">
      <AppDialog v-model:open="isAdding" :title="t('decks.add')">
        <template #trigger>
          <AppButton>
            <Plus aria-hidden="true" />
            {{ t('decks.add') }}
          </AppButton>
        </template>
        <form class="flex flex-col gap-4" @submit.prevent="handleCreate">
          <AppField v-slot="control" is-required :label="t('decks.name')">
            <AppInput v-model="name" v-bind="control" required maxlength="60" :placeholder="t('decks.example')" />
          </AppField>
          <AppButton type="submit" size="lg" :is-loading="isPending">{{ t('decks.create') }}</AppButton>
        </form>
      </AppDialog>
    </PageHeader>
    <LoadFailed v-if="isError" @retry="refetch()" />
    <div v-else-if="!decks" class="grid gap-8 sm:grid-cols-2">
      <AppSkeleton v-for="card in 2" :key="card" class="h-56 rounded-lg" />
    </div>
    <AppEmpty
      v-else-if="decks.length === 0"
      :icon="Layers"
      :title="t('decks.emptyTitle')"
      :description="t('decks.emptyText')"
    />
    <ul v-else class="grid gap-x-8 gap-y-10 pt-3 sm:grid-cols-2">
      <li v-for="deck in decks" :key="deck.id" class="group pile relative">
        <article class="relative flex h-full flex-col gap-6 rounded-lg border border-border bg-surface p-6">
          <div class="grow">
            <h2 class="text-xl font-semibold break-words text-fg">
              <RouterLink :to="{ name: 'deck', params: { id: deck.id } }" class="rounded-sm focus-ring hover:underline">
                <bdi>{{ deck.name }}</bdi>
              </RouterLink>
            </h2>
            <p class="text-fg-muted">{{ t('decks.cards', deck.cards.length) }}</p>
          </div>
          <StrengthBar :cards="deck.cards" />
          <AppButton v-if="deck.waiting" as-child size="lg">
            <RouterLink :to="{ name: 'study', params: { id: deck.id } }">{{
              t('decks.study', deck.waiting)
            }}</RouterLink>
          </AppButton>
          <p v-else class="flex h-10 items-center text-fg-muted">{{ t('decks.rest') }}</p>
        </article>
      </li>
    </ul>
  </div>
</template>
