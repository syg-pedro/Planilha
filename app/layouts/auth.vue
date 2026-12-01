<template>
  <UContainer as="main" class="auth-page grid min-h-dvh place-items-center py-8">
    <UCard class="w-full max-w-sm" :ui="{ header: 'p-0 sm:px-0', body: 'p-5 sm:p-6' }">
      <template #header>
        <div class="auth-brand">
          <img src="/brand/planilha-icon.svg" alt="" />
          <span>Planilha</span>
        </div>
      </template>
      <slot />
    </UCard>
  </UContainer>
</template>
