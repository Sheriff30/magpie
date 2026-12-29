<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import { RouterLink } from 'vue-router';

import AppLogo from '@/components/shared/AppLogo.vue';
import LanguageToggle from '@/components/shared/LanguageToggle.vue';
import MadeBy from '@/components/shared/MadeBy.vue';
import ThemeToggle from '@/components/shared/ThemeToggle.vue';
import { AppButton } from '@/components/ui';
import { useTitle } from '@/composables/useTitle';

import DealtCards from './DealtCards.vue';
import ForgettingCurve from './ForgettingCurve.vue';

const { t } = useI18n();
useTitle(() => t('landing.title'));
</script>

<template>
  <div class="overflow-x-clip">
    <header class="mx-auto flex max-w-6xl items-center justify-between gap-2 px-5 py-4">
      <AppLogo />
      <div class="flex items-center gap-1">
        <LanguageToggle />
        <ThemeToggle />
        <AppButton as-child variant="ghost" class="max-sm:hidden">
          <RouterLink :to="{ name: 'login' }">{{ t('auth.login.title') }}</RouterLink>
        </AppButton>
      </div>
    </header>
    <main>
      <section
        class="mx-auto grid max-w-6xl items-center gap-x-8 gap-y-10 px-5 py-10 lg:grid-cols-[1.1fr_1fr] lg:py-16"
      >
        <div class="flex flex-col items-start gap-6">
          <h1
            class="text-5xl font-bold tracking-tight text-balance text-fg sm:text-6xl rtl:leading-tight rtl:tracking-normal"
          >
            {{ t('landing.title') }}
          </h1>
          <p class="max-w-lg text-lg text-pretty text-fg-muted">{{ t('landing.text') }}</p>
          <div class="flex flex-wrap gap-3">
            <AppButton as-child size="lg" class="h-12 px-6 text-md">
              <RouterLink :to="{ name: 'demo' }">{{ t('landing.try') }}</RouterLink>
            </AppButton>
            <AppButton as-child size="lg" variant="outline" class="h-12 px-6 text-md">
              <RouterLink :to="{ name: 'sign-up' }">{{ t('auth.signUp.title') }}</RouterLink>
            </AppButton>
          </div>
        </div>
        <DealtCards />
      </section>

      <section class="bg-surface">
        <div class="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-20">
          <div class="grid gap-x-16 gap-y-3 md:grid-cols-2">
            <h2 class="text-4xl font-bold tracking-tight text-balance text-fg rtl:tracking-normal">
              {{ t('landing.curve.title') }}
            </h2>
            <p class="text-lg text-pretty text-fg-muted">{{ t('landing.curve.text') }}</p>
          </div>
          <ForgettingCurve />
        </div>
      </section>

      <section class="mx-auto grid max-w-6xl gap-10 px-5 py-20 md:grid-cols-3">
        <div v-for="point in ['paste', 'keys', 'share']" :key="point" class="pile relative">
          <div class="relative h-full rounded-lg border border-border bg-surface p-6">
            <h2 class="text-lg font-semibold text-fg">{{ t(`landing.points.${point}.title`) }}</h2>
            <p class="mt-2 text-md text-pretty text-fg-muted">{{ t(`landing.points.${point}.text`) }}</p>
          </div>
        </div>
      </section>

      <section class="mx-auto flex max-w-6xl flex-col items-start gap-6 px-5 pb-24">
        <h2 class="text-3xl font-bold tracking-tight text-balance text-fg rtl:tracking-normal">
          {{ t('landing.end') }}
        </h2>
        <AppButton as-child size="lg" class="h-12 px-6 text-md">
          <RouterLink :to="{ name: 'demo' }">{{ t('landing.try') }}</RouterLink>
        </AppButton>
      </section>
    </main>
    <MadeBy />
  </div>
</template>
