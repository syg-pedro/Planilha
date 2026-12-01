<template>
  <BaseModal :open="showManual" title="Instalar Planilha" subtitle="Adicione à tela inicial do seu celular" @close="closeManual">
    <ol class="space-y-4 text-sm text-muted">
      <li class="flex items-start gap-3"><UBadge color="neutral" variant="subtle">1</UBadge><span>Abra o menu do navegador (⋮ ou ⋯), no topo ou na barra de endereço.</span></li>
      <li class="flex items-start gap-3"><UBadge color="neutral" variant="subtle">2</UBadge><span>Toque em “Adicionar à tela inicial” ou “Instalar app”.</span></li>
      <li class="flex items-start gap-3"><UBadge color="neutral" variant="subtle">3</UBadge><span>Confirme tocando em “Adicionar” ou “Instalar”.</span></li>
    </ol>
    <UAlert class="mt-5" color="neutral" variant="subtle" icon="i-lucide-info" description="A instalação depende do navegador. No celular, abra a Planilha por HTTPS para usar os recursos de aplicativo." />
    <template #footer><UButton @click="closeManual">Entendi</UButton></template>
  </BaseModal>
</template>

<script setup lang="ts">
const showManual = useState('pwa-show-manual', () => false)
const closeManual = () => { showManual.value = false }
</script>
