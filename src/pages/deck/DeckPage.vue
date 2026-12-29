<script setup lang="ts">
import { ArrowLeft, Check, Link, Pencil, Trash2 } from '@lucide/vue';
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import { type Card, decksApi } from '@/api/decks';
import LoadFailed from '@/components/shared/LoadFailed.vue';
import PageHeader from '@/components/shared/PageHeader.vue';
import StrengthBar from '@/components/shared/StrengthBar.vue';
import { AppButton, AppCard, AppConfirm, AppEmpty, AppSkeleton, AppSwitch } from '@/components/ui';
import { useCopy } from '@/composables/useCopy';
import { useDeck, useDeckChange } from '@/composables/useDecks';
import { useToast } from '@/composables/useToast';
import { queueOf } from '@/lib/memory';

import AddCards from './AddCards.vue';
import CardDialog from './CardDialog.vue';

const { t } = useI18n();
const { toast } = useToast();
const { wasCopied, copy } = useCopy();
const router = useRouter();
const id = String(useRoute().params.id);
const { deck, isError, refetch } = useDeck(id);
const waiting = computed(() => queueOf(deck.value?.cards ?? [], new Date()).length);
const link = `${window.location.origin}/deck/${id}`;
const onError = () => toast(t('common.failed'), 'danger');

const { mutate: update } = useDeckChange(decksApi.update);
const { mutate: removeCard } = useDeckChange(decksApi.removeCard);
const { mutate: remove, isPending } = useDeckChange(decksApi.remove);

const edited = ref<Card>();
const isEditing = ref(false);
const handleEdit = (card: Card) => {
  edited.value = card;
  isEditing.value = true;
};
const isAsking = ref(false);
const handleRemove = () => remove(id, { onSuccess: () => void router.push({ name: 'decks' }), onError });
</script>

<template>
  <div class="flex flex-col gap-8">
    <RouterLink
      :to="{ name: 'decks' }"
      class="flex items-center gap-1.5 self-start rounded-sm text-sm text-fg-muted focus-ring hover:text-fg"
    >
      <ArrowLeft aria-hidden="true" class="size-4 rtl:-scale-x-100" />
      {{ t('nav.decks') }}
    </RouterLink>
    <LoadFailed v-if="isError" @retry="refetch()" />
    <AppSkeleton v-else-if="deck === undefined" class="h-80 rounded-lg" />
    <AppEmpty v-else-if="deck === null" :title="t('deck.goneTitle')" :description="t('deck.goneText')" />
    <template v-else>
      <PageHeader :title="deck.name" :description="t('decks.cards', deck.cards.length)">
        <div class="flex gap-2">
          <AppButton variant="ghost" size="icon" :aria-label="t('deck.remove')" @click="isAsking = true">
            <Trash2 aria-hidden="true" />
          </AppButton>
          <AppButton v-if="waiting" as-child>
            <RouterLink :to="{ name: 'study', params: { id } }">{{ t('decks.study', waiting) }}</RouterLink>
          </AppButton>
        </div>
      </PageHeader>
      <StrengthBar v-if="deck.cards.length" :cards="deck.cards" />

      <div class="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <section>
          <h2 class="sr-only">{{ t('deck.cards') }}</h2>
          <AppEmpty v-if="deck.cards.length === 0" :title="t('deck.emptyTitle')" :description="t('deck.emptyText')" />
          <ul class="flex flex-col gap-2">
            <li
              v-for="card in deck.cards"
              :key="card.id"
              class="flex items-center gap-3 rounded-md border border-border bg-surface py-2 ps-4 pe-2"
            >
              <div class="grid min-w-0 grow gap-x-6 sm:grid-cols-2">
                <p dir="auto" class="font-medium break-words text-fg">{{ card.front }}</p>
                <p dir="auto" class="break-words text-fg-muted">{{ card.back }}</p>
              </div>
              <div class="flex shrink-0">
                <AppButton
                  variant="ghost"
                  size="icon"
                  :aria-label="t('card.editOf', { front: card.front })"
                  @click="handleEdit(card)"
                >
                  <Pencil aria-hidden="true" />
                </AppButton>
                <AppButton
                  variant="ghost"
                  size="icon"
                  :aria-label="t('card.removeOf', { front: card.front })"
                  @click="removeCard(card.id, { onError })"
                >
                  <Trash2 aria-hidden="true" />
                </AppButton>
              </div>
            </li>
          </ul>
        </section>
        <div class="flex flex-col gap-6 max-lg:order-first">
          <AddCards :deck="deck.id" />
          <AppCard class="flex flex-col gap-3">
            <label class="flex cursor-pointer items-center justify-between gap-3 font-medium text-fg">
              {{ t('share.title') }}
              <AppSwitch
                :model-value="deck.isShared"
                @update:model-value="(isShared) => deck && update({ id, name: deck.name, isShared }, { onError })"
              />
            </label>
            <p class="text-sm text-fg-muted">{{ t('share.text') }}</p>
            <AppButton v-if="deck.isShared" variant="outline" @click="copy(link)">
              <component :is="wasCopied ? Check : Link" aria-hidden="true" />
              <span aria-live="polite">{{ t(wasCopied ? 'share.copied' : 'share.copy') }}</span>
            </AppButton>
          </AppCard>
        </div>
      </div>
      <CardDialog v-if="edited" v-model:open="isEditing" :card="edited" />
      <AppConfirm
        v-model:open="isAsking"
        :title="t('deck.ask', { name: deck.name })"
        :description="t('deck.askText')"
        :confirm-label="t('deck.confirm')"
        :is-loading="isPending"
        @confirm="handleRemove"
      />
    </template>
  </div>
</template>
