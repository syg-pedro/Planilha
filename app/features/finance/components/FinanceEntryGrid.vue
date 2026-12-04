<template>
  <UCard class="ledger" :ui="{ body: 'p-0 sm:p-0' }">
    <ul v-if="entries.length" class="ledger__list" aria-label="Lançamentos do período">
      <li
        v-for="entry in sortedEntries"
        :key="entry.id"
        class="ledger__row"
        :class="{ 'ledger__row--saved': highlighted.includes(entry.id), 'ledger__row--swiping': swipe.id === entry.id && swipe.dx > 0 }"
        @pointerdown="startSwipe(entry, $event)"
        @pointermove="moveSwipe($event)"
        @pointerup="endSwipe(entry)"
        @pointercancel="resetSwipe"
        @click="openRow(entry, $event)"
      >
        <span class="ledger__swipe-hint" aria-hidden="true">{{ actionLabel(entry) }}</span>
        <div class="ledger__content" :style="swipe.id === entry.id ? { transform: `translateX(${swipe.dx}px)` } : undefined">
          <UButton
            color="neutral"
            variant="ghost"
            class="ledger__description"
            :aria-label="`Editar ${entry.title}`"
            @click.stop="$emit('edit', entry)"
          >
            <strong>{{ entry.title }}</strong
            ><small
              >{{ formatDate(dateMode === 'competence' ? entry.competenceDate : entry.dueDate) }} ·
              {{ accountName(entry)
              }}<template v-if="entry.installmentTotal">
                · {{ entry.installmentIndex }}/{{ entry.installmentTotal }}</template
              ><template v-if="excluded(entry)"> · fora do saldo</template></small
            >
          </UButton>
          <div class="ledger__amount" :class="{ ledger__income: entry.kind === 'income' }">
            <strong>{{ format(entry.amount) }}</strong
            ><FinanceEntryStatusBadge :entry="entry" />
          </div>
          <UButton
            :color="entry.status === 'paid' ? 'neutral' : 'primary'"
            :variant="entry.status === 'paid' ? 'outline' : 'solid'"
            :icon="entry.status === 'paid' ? 'i-lucide-undo-2' : 'i-lucide-check'"
            class="finance-control ledger__status"
            :disabled="busy"
            :aria-label="`${entry.status === 'paid' ? entry.kind === 'income' ? 'Desfazer recebimento' : 'Desfazer pagamento' : actionLabel(entry)}: ${entry.title}`"
            @click.stop="$emit('toggle', entry)"
            ><span class="ledger__status-label">{{ actionLabel(entry) }}</span></UButton
          >
        </div>
      </li>
    </ul>
    <BaseEmptyState
      v-else
      icon="grid"
      title="Nenhum lançamento encontrado"
      body="Ajuste o período ou os filtros para encontrar seus lançamentos."
    />
    <p class="ledger__count">
      {{ entries.length }} {{ entries.length === 1 ? 'lançamento exibido' : 'lançamentos exibidos' }} · Toque
      no lançamento para editar<span class="ledger__count-touch"> ou deslize para a direita para pagar</span>.
    </p>
  </UCard>
</template>
<script setup lang="ts">
import { computed, reactive } from 'vue'
import type { Account, FinanceEntry, PeriodMode } from '#shared/types'
import { sortFinanceListEntries } from '#shared/financeQuery'
import { useCurrency } from '../composables/useCurrency'
import FinanceEntryStatusBadge from './FinanceEntryStatusBadge.vue'
const props = withDefaults(
  defineProps<{
    entries: FinanceEntry[]
    accounts: Account[]
    dateMode: PeriodMode
    busy?: boolean
    highlighted?: string[]
  }>(),
  { busy: false, highlighted: () => [] }
)
const emit = defineEmits<{ edit: [entry: FinanceEntry]; toggle: [entry: FinanceEntry] }>()
const SWIPE_DISTANCE = 96
const { format } = useCurrency()
const { formatDate } = useDateFormat()
const sortedEntries = computed(() => sortFinanceListEntries(props.entries, props.dateMode))
const swipe = reactive({ id: '', startX: 0, startY: 0, dx: 0, locked: false, moved: false })
const accountName = (entry: FinanceEntry) =>
  props.accounts.find((account) => account.id === entry.accountId)?.name ?? 'Sem conta'
const excluded = (entry: FinanceEntry) =>
  entry.excludeFromCalc ||
  props.accounts.some((account) => account.id === entry.accountId && account.type === 'benefit')
const actionLabel = (entry: FinanceEntry) =>
  entry.status === 'paid' ? 'Desfazer' : entry.kind === 'income' ? 'Receber' : 'Pagar'
function resetSwipe() {
  Object.assign(swipe, { id: '', dx: 0, locked: false })
}
function startSwipe(entry: FinanceEntry, event: PointerEvent) {
  if (event.pointerType !== 'touch' || props.busy) return
  Object.assign(swipe, { id: entry.id, startX: event.clientX, startY: event.clientY, dx: 0, locked: false, moved: false })
}
function moveSwipe(event: PointerEvent) {
  if (!swipe.id || swipe.locked) return
  const dx = event.clientX - swipe.startX
  const dy = event.clientY - swipe.startY
  if (!swipe.moved && Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) {
    swipe.locked = true
    swipe.dx = 0
    return
  }
  if (Math.abs(dx) > 8) swipe.moved = true
  swipe.dx = Math.max(0, Math.min(dx, SWIPE_DISTANCE * 1.4))
}
function endSwipe(entry: FinanceEntry) {
  if (swipe.id === entry.id && !swipe.locked && swipe.dx >= SWIPE_DISTANCE) emit('toggle', entry)
  resetSwipe()
}
function openRow(entry: FinanceEntry, event: MouseEvent) {
  if (swipe.moved) {
    swipe.moved = false
    return
  }
  if ((event.target as HTMLElement).closest('button, a')) return
  emit('edit', entry)
}
</script>
<style scoped>
.ledger__list {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: hidden;
}
.ledger__row {
  position: relative;
  border-bottom: 1px solid var(--border);
  cursor: pointer;
  touch-action: pan-y;
}
.ledger__row:last-child {
  border-bottom: 0;
}
.ledger__content {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) 140px 110px;
  align-items: center;
  gap: 16px;
  padding: 8px 14px;
  background: var(--surface);
  transition: transform var(--ds-motion-base) var(--ds-motion-ease);
}
.ledger__row--swiping .ledger__content {
  transition: none;
}
.ledger__swipe-hint {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  padding-left: 18px;
  font-weight: 600;
  color: var(--ui-text-inverted);
  background: var(--ui-primary);
}
.ledger__description {
  display: grid;
  gap: 4px;
  min-width: 0;
  background: none;
  border: 0;
  text-align: left;
  font: inherit;
  color: var(--text);
  cursor: pointer;
  padding: 4px 0;
}
.ledger__description strong {
  font-size: 0.8125rem;
  overflow-wrap: anywhere;
}
.ledger__description small {
  color: var(--text3);
  font-size: 0.6875rem;
}
.ledger__amount {
  display: grid;
  justify-items: end;
  gap: 4px;
  text-align: right;
  font-variant-numeric: tabular-nums;
}
.ledger__amount strong {
  font-size: 0.8125rem;
}
.ledger__income strong {
  color: var(--success);
}
.ledger__status {
  justify-content: center;
}
.ledger__row--saved {
  animation: ds-saved-row 600ms ease-out;
}
.ledger__count {
  font-size: 0.6875rem;
  color: var(--text3);
  margin: 8px 14px;
}
.ledger__count-touch {
  display: none;
}
@media (max-width: 767px) {
  .ledger__content {
    grid-template-columns: minmax(0, 1fr) auto 44px;
    gap: 10px;
    padding: 6px 8px 6px 12px;
  }
  .ledger__description {
    padding: 2px 0;
  }
  .ledger__description strong {
    font-size: 0.875rem;
  }
  .ledger__description small {
    font-size: 0.75rem;
  }
  .ledger__amount strong {
    font-size: 0.875rem;
  }
  .ledger__status {
    width: 44px;
    height: 44px;
    padding: 0;
    border-radius: 999px;
  }
  .ledger__status-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
  .ledger__count-touch {
    display: inline;
  }
}
</style>
