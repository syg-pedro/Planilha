<template>
  <div class="glass-settings">
    <div class="glass-sample" aria-hidden="true">
      <span class="liquid-glass glass-chip"><UIcon name="i-lucide-calendar-days" /> Planilha</span>
    </div>
    <label class="glass-range">
      <span>Intensidade do vidro <output>{{ prefs.tint }}%</output></span>
      <input v-model.number="prefs.tint" type="range" min="0" max="100" :disabled="prefs.solid">
      <small><span>Transparente</span><span>Tonalizado</span></small>
    </label>
    <USwitch v-model="prefs.solid" label="Reduzir transparência" />
    <USwitch v-model="prefs.still" label="Reduzir movimento" />
    <p class="text-xs text-muted">Preferências de vidro salvas neste aparelho.</p>
  </div>
</template>

<script setup lang="ts">
const prefs = useGlassAppearance()
</script>
