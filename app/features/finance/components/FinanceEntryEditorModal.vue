<template>
  <BaseModal
    :open="open"
    :title="entry && !creating ? 'Editar lançamento' : 'Novo lançamento'"
    :subtitle="
      creating
        ? step === 1
          ? 'Comece pelo valor.'
          : 'Complete os dados. O resto fica em Mais opções.'
        : 'Altere os dados deste lançamento.'
    "
    :busy="busy"
    :max-width="560"
    @close="emit('close')"
  >
    <form
      :id="formId"
      ref="form"
      novalidate
      class="ds-form-grid entry-editor"
      @submit.prevent="onSave"
    >
      <slot name="context" />
      <UAlert
        v-if="error || localError"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        color="error"
        :description="error || localError"
      />
      <fieldset class="ds-form-grid" :disabled="busy">
        <template v-if="step === 1">
          <UTabs
            v-model="draft.kind"
            :items="kindItems"
            :content="false"
            class="w-full"
            aria-label="Tipo de lançamento"
          />
          <BaseInput
            v-model="draft.amount"
            :label="draft.kind === 'card' ? 'Valor total da compra (R$)' : 'Valor (R$)'"
            type="number"
            inputmode="decimal"
            min="0"
            step="0.01"
            placeholder="0,00"
            class="entry-editor__amount"
            :error="errors.amount"
            required
            autofocus
          />
        </template>
        <template v-else>
          <div v-if="creating" class="entry-editor__summary">
            <span
              ><strong class="tabular-nums">{{ formatMoney(Number(draft.amount) || 0) }}</strong> ·
              {{ kindItems.find((item) => item.value === draft.kind)?.label }}</span
            >
            <BaseButton variant="ghost" @click="step = 1">Alterar</BaseButton>
          </div>
          <template v-else>
            <UTabs
              v-model="draft.kind"
              :items="kindItems"
              :content="false"
              class="w-full"
              aria-label="Tipo de lançamento"
            />
            <BaseInput
              v-model="draft.amount"
              label="Valor (R$)"
              type="number"
              inputmode="decimal"
              min="0"
              step="0.01"
              placeholder="0,00"
              :error="errors.amount"
              required
            />
          </template>
          <BaseInput
            v-model="draft.title"
            label="Descrição"
            placeholder="Ex.: Mercado, Salário…"
            :error="errors.title"
            required
            autocomplete="off"
            :autofocus="creating"
          />
          <div class="ds-form-row">
            <BaseInput
              v-model="draft.dueDate"
              :label="dateLabel"
              type="date"
              :disabled="busy"
              :error="errors.dueDate"
              required
            />
            <BaseInput
              v-if="draft.kind === 'card'"
              v-model.number="draft.installments"
              label="Parcelas"
              type="number"
              inputmode="numeric"
              min="1"
              max="48"
              step="1"
              :error="errors.installments"
            />
          </div>
          <p v-if="cardPreview" class="entry-editor__hint">{{ cardPreview }}</p>
          <div class="entry-editor__accounts">
            <span class="entry-editor__label">{{ draft.kind === 'card' ? 'Cartão' : 'Conta' }}</span>
            <div
              class="entry-editor__chips"
              role="radiogroup"
              :aria-label="draft.kind === 'card' ? 'Cartão' : 'Conta'"
            >
              <UButton
                v-if="draft.kind !== 'card'"
                role="radio"
                :aria-checked="!draft.accountId"
                :color="!draft.accountId ? 'primary' : 'neutral'"
                :variant="!draft.accountId ? 'solid' : 'outline'"
                class="entry-editor__chip"
                @click="draft.accountId = ''"
                >Sem conta</UButton
              >
              <UButton
                v-for="account in accountOptions"
                :key="account.id"
                role="radio"
                :aria-checked="draft.accountId === account.id"
                :color="draft.accountId === account.id ? 'primary' : 'neutral'"
                :variant="draft.accountId === account.id ? 'solid' : 'outline'"
                class="entry-editor__chip"
                @click="draft.accountId = account.id"
                >{{ account.name }}</UButton
              >
            </div>
            <p v-if="draft.kind === 'card' && !accountOptions.length" class="entry-editor__hint">
              Nenhum cartão cadastrado. Cadastre em Contas e cartões.
            </p>
            <p v-if="errors.accountId" class="entry-editor__error">{{ errors.accountId }}</p>
          </div>
          <UCollapsible
            v-model:open="detailsOpen"
            :disabled="busy"
            class="entry-editor__details"
          >
            <UButton
              color="neutral"
              variant="ghost"
              class="finance-control w-full justify-between"
              >Mais opções<template #trailing
                ><BaseIcon
                  name="chevron_down"
                  :size="16"
                  :class="{ 'rotate-180': detailsOpen }" /></template
            ></UButton>
            <template #content>
              <div class="ds-form-grid entry-editor__advanced">
                <div class="ds-form-row">
                  <BaseDropdown
                    v-if="draft.kind !== 'card'"
                    v-model="draft.status"
                    label="Status"
                    :disabled="busy"
                    ><option value="pending">Pendente</option>
                    <option value="paid">
                      {{ draft.kind === 'income' ? 'Recebido' : 'Pago' }}
                    </option>
                    <option value="review">Revisar</option></BaseDropdown
                  >
                  <BaseDropdown
                    v-model="draft.categoryId"
                    label="Categoria"
                    :disabled="busy"
                    ><option value="">Sem categoria</option>
                    <option
                      v-for="category in categories"
                      :key="category.id"
                      :value="category.id"
                    >
                      {{ category.name }}
                    </option></BaseDropdown
                  >
                </div>
                <BaseInput
                  v-if="draft.kind !== 'card'"
                  v-model="draft.competenceDate"
                  label="Competência"
                  type="date"
                  :disabled="busy"
                  hint="Data usada no planejamento por competência."
                  :error="errors.competenceDate"
                  @update:model-value="competenceTouched = true"
                />
                <BaseInput
                  v-if="allowRecurrence && draft.kind !== 'card'"
                  v-model.number="draft.recurrence"
                  label="Repetir por quantos meses?"
                  type="number"
                  inputmode="numeric"
                  min="1"
                  max="120"
                  step="1"
                  :hint="
                    Number(draft.recurrence) > 1
                      ? `Cria ${draft.recurrence} lançamentos, um por mês. Os seguintes ficam pendentes.`
                      : '1 = somente este mês.'
                  "
                  :error="errors.recurrence"
                />
                <div v-if="isInstallment" class="ds-form-row">
                  <BaseInput
                    v-model.number="draft.installmentIndex"
                    label="Parcela nº"
                    type="number"
                    inputmode="numeric"
                    min="1"
                    step="1"
                    :error="errors.installmentIndex"
                  />
                  <BaseInput
                    v-model.number="draft.installmentTotal"
                    label="Total de parcelas"
                    type="number"
                    inputmode="numeric"
                    min="1"
                    step="1"
                    :error="errors.installmentTotal"
                  />
                </div>
                <UCheckbox
                  v-model="draft.excludeFromCalc"
                  label="Excluir dos totais"
                  description="Para valores informativos, como benefícios."
                  :disabled="busy"
                />
                <BaseTextarea
                  v-model="draft.description"
                  label="Observações"
                  :rows="2"
                  placeholder="Informações opcionais…"
                />
                <BaseButton
                  v-if="entry && !creating"
                  variant="danger"
                  class="entry-editor__delete"
                  :disabled="busy"
                  @click="onDelete"
                  >Excluir lançamento</BaseButton
                >
              </div>
            </template>
          </UCollapsible>
        </template>
      </fieldset>
      <UAlert
        v-if="Object.keys(errors).length"
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        color="error"
        description="Revise os campos indicados para salvar."
      />
    </form>
    <template #footer>
      <div class="entry-editor__footer">
        <span class="entry-editor__spacer" />
        <BaseButton variant="ghost" :disabled="busy" @click="emit('close')"
          >Cancelar</BaseButton
        >
        <BaseButton
          type="submit"
          :form="formId"
          variant="primary"
          :loading="busy"
          >{{ step === 1 ? 'Continuar' : busy ? 'Salvando…' : 'Salvar' }}</BaseButton
        >
      </div>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import { computed, nextTick, reactive, ref, useId, watch } from 'vue'
import type { Account, Category, FinanceEntry } from '#shared/types'
import { cardPurchaseInstallments } from '#shared/finance'
import BaseButton from '~/components/base/BaseButton.vue'
import BaseDropdown from '~/components/base/BaseDropdown.vue'
import BaseInput from '~/components/base/BaseInput.vue'
import BaseModal from '~/components/base/BaseModal.vue'
import BaseTextarea from '~/components/base/BaseTextarea.vue'
import { useCurrency } from '../composables/useCurrency'

const props = withDefaults(
  defineProps<{
    open: boolean
    entry: FinanceEntry | null
    accounts: Account[]
    categories: Category[]
    allowRecurrence?: boolean
    creating?: boolean
    busy?: boolean
    error?: string
  }>(),
  { allowRecurrence: false, creating: false, busy: false, error: '' },
)
const emit = defineEmits<{
  (event: 'close'): void
  (event: 'save', value: Partial<FinanceEntry>[]): void
  (event: 'delete', id: string): void
}>()
const LAST_ACCOUNT_KEY = 'planilha:last-account'
const { toIsoDate, formatDate } = useDateFormat()
const { format: formatMoney } = useCurrency()
const formId = `entry-${useId()}`
const form = ref<HTMLFormElement | null>(null)
const step = ref<1 | 2>(2)
const detailsOpen = ref(false)
const competenceTouched = ref(false)
const localError = ref('')
const errors = reactive<Record<string, string>>({})
const draft = reactive({
  id: '',
  title: '',
  description: '',
  amount: '' as string | number,
  kind: 'expense' as 'expense' | 'income' | 'card',
  status: 'pending',
  dueDate: '',
  competenceDate: '',
  accountId: '',
  categoryId: '',
  installmentIndex: null as number | string | null,
  installmentTotal: null as number | string | null,
  excludeFromCalc: false,
  recurrence: 1 as number | string,
  installments: 1 as number | string,
})
const kindItems = computed(() => [
  { label: 'Despesa', value: 'expense' },
  { label: 'Receita', value: 'income' },
  ...(props.creating ? [{ label: 'Compra no cartão', value: 'card' }] : []),
])
const accountOptions = computed(() =>
  draft.kind === 'card'
    ? props.accounts.filter((account) => account.type === 'credit_card')
    : props.accounts,
)
const dateLabel = computed(() =>
  draft.kind === 'card'
    ? 'Data da compra'
    : draft.kind === 'income'
      ? 'Recebimento'
      : 'Vencimento',
)
const isInstallment = computed(
  () => draft.installmentIndex != null || draft.installmentTotal != null,
)
const cardInstallments = computed(() => {
  const account = props.accounts.find((item) => item.id === draft.accountId)
  const total = Number(draft.amount)
  const count = Number(draft.installments)
  const purchase = toIsoDate(draft.dueDate)
  if (draft.kind !== 'card' || !account || !purchase || !(total > 0) || !Number.isInteger(count) || count < 1 || count > 48)
    return []
  return cardPurchaseInstallments(purchase, total, count, account.closingDay, account.dueDay)
})
const cardPreview = computed(() => {
  const [first] = cardInstallments.value
  if (!first) return ''
  const count = cardInstallments.value.length
  return `${count > 1 ? `${count}× de ${formatMoney(cardInstallments.value.at(-1)!.amount)}` : formatMoney(first.amount)} · 1ª fatura vence em ${formatDate(first.dueDate)}`
})
function readLastAccount() {
  try {
    return localStorage.getItem(LAST_ACCOUNT_KEY) ?? ''
  } catch {
    return ''
  }
}
function saveLastAccount(id: string) {
  try {
    if (id) localStorage.setItem(LAST_ACCOUNT_KEY, id)
  } catch {
    return
  }
}
function clearErrors() {
  for (const key of Object.keys(errors)) Reflect.deleteProperty(errors, key)
  localError.value = ''
}
watch(
  [() => props.entry, () => props.open],
  ([entry, open]) => {
    if (!open) return
    clearErrors()
    const today = new Date()
    const todayDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
    const lastAccount = readLastAccount()
    Object.assign(draft, {
      id: entry?.id ?? (props.creating ? crypto.randomUUID() : ''),
      title: entry?.title ?? '',
      description: entry?.description ?? '',
      amount: props.creating && !entry?.amount ? '' : String(entry?.amount ?? ''),
      kind: entry?.kind ?? 'expense',
      status: entry?.status ?? 'pending',
      dueDate: entry?.dueDate ?? todayDate,
      competenceDate: entry?.competenceDate ?? entry?.dueDate ?? todayDate,
      accountId:
        entry?.accountId ??
        (props.creating && props.accounts.some((account) => account.id === lastAccount) ? lastAccount : ''),
      categoryId: entry?.categoryId ?? '',
      installmentIndex: entry?.installmentIndex ?? null,
      installmentTotal: entry?.installmentTotal ?? null,
      excludeFromCalc: entry?.excludeFromCalc ?? false,
      recurrence: 1,
      installments: 1,
    })
    step.value = props.creating ? 1 : 2
    competenceTouched.value = Boolean(
      entry && entry.competenceDate !== entry.dueDate,
    )
    detailsOpen.value = Boolean(
      !props.creating &&
        (draft.description ||
          draft.excludeFromCalc ||
          isInstallment.value ||
          draft.competenceDate !== draft.dueDate),
    )
  },
  { immediate: true },
)
watch(
  () => draft.dueDate,
  (date) => {
    if (props.creating && !competenceTouched.value) draft.competenceDate = date
  },
)
watch(
  () => draft.kind,
  (kind) => {
    if (kind === 'card' && !accountOptions.value.some((account) => account.id === draft.accountId))
      draft.accountId = accountOptions.value[0]?.id ?? ''
  },
)
// Clamp only the day when copying into shorter months, preserving the original date and values.
function shiftIsoMonths(iso: string, add: number): string {
  const [year, month, day] = iso.split('-').map(Number)
  if (!year || !month || !day) return iso
  const lastDay = new Date(Date.UTC(year, month + add, 0)).getUTCDate()
  return new Date(Date.UTC(year, month - 1 + add, Math.min(day, lastDay)))
    .toISOString()
    .slice(0, 10)
}
async function showValidation() {
  if (
    errors.competenceDate ||
    errors.recurrence ||
    errors.installmentIndex ||
    errors.installmentTotal
  )
    detailsOpen.value = true
  await nextTick()
  const invalid = form.value?.querySelector<HTMLElement>(
    '[aria-invalid="true"]',
  )
  ;(invalid?.querySelector<HTMLElement>('[role="spinbutton"][contenteditable="true"]') ?? invalid)?.focus()
  invalid?.scrollIntoView({ block: 'nearest' })
}
function parsedAmount() {
  return String(draft.amount).trim() === '' ? NaN : Number(draft.amount)
}
function onSave() {
  if (props.busy) return
  clearErrors()
  const amount = parsedAmount()
  if (!Number.isFinite(amount) || amount < 0 || (draft.kind === 'card' && amount === 0))
    errors.amount = draft.kind === 'card' ? 'Informe o valor total da compra.' : 'Informe um valor igual ou maior que zero.'
  if (step.value === 1) {
    if (errors.amount) void showValidation()
    else step.value = 2
    return
  }
  const dueDate = toIsoDate(draft.dueDate)
  const competenceDate = toIsoDate(draft.competenceDate)
  const recurrence = props.allowRecurrence ? Number(draft.recurrence) : 1
  if (!draft.title.trim()) errors.title = 'Informe uma descrição.'
  if (!dueDate) errors.dueDate = 'Informe uma data válida.'
  if (!competenceDate) errors.competenceDate = 'Informe uma competência válida.'
  if (draft.kind === 'card') {
    const count = Number(draft.installments)
    if (!Number.isInteger(count) || count < 1 || count > 48)
      errors.installments = 'Use de 1 a 48 parcelas.'
    if (!draft.accountId) errors.accountId = 'Escolha o cartão da compra.'
  } else if (!Number.isInteger(recurrence) || recurrence < 1 || recurrence > 120)
    errors.recurrence = 'Use um número inteiro entre 1 e 120.'
  const installmentIndex =
    draft.installmentIndex == null || draft.installmentIndex === ''
      ? null
      : Number(draft.installmentIndex)
  const installmentTotal =
    draft.installmentTotal == null || draft.installmentTotal === ''
      ? null
      : Number(draft.installmentTotal)
  if (isInstallment.value) {
    if (
      installmentIndex == null ||
      !Number.isInteger(installmentIndex) ||
      installmentIndex < 1
    )
      errors.installmentIndex = 'Informe o número da parcela.'
    if (
      installmentTotal == null ||
      !Number.isInteger(installmentTotal) ||
      installmentTotal < 1
    )
      errors.installmentTotal = 'Informe o total de parcelas.'
    if (
      installmentIndex != null &&
      installmentTotal != null &&
      installmentIndex > installmentTotal
    )
      errors.installmentIndex = 'A parcela não pode superar o total.'
  }
  if (!draft.id)
    localError.value =
      'Nenhum lançamento selecionado. Feche e abra o editor novamente.'
  if (
    Object.keys(errors).length ||
    localError.value ||
    !dueDate ||
    !competenceDate
  ) {
    void showValidation()
    return
  }
  const shared = {
    title: draft.title.trim(),
    description: draft.description,
    amount,
    kind: draft.kind === 'income' ? ('income' as const) : ('expense' as const),
    accountId: draft.accountId || null,
    categoryId: draft.categoryId || null,
    installmentIndex,
    installmentTotal,
    excludeFromCalc: draft.excludeFromCalc,
  }
  saveLastAccount(draft.accountId)
  if (draft.kind === 'card') {
    const total = cardInstallments.value.length
    emit(
      'save',
      cardInstallments.value.map((item, index) => ({
        ...shared,
        id: index === 0 ? draft.id : crypto.randomUUID(),
        amount: item.amount,
        status: 'pending' as const,
        dueDate: item.dueDate,
        competenceDate: item.dueDate,
        installmentIndex: total > 1 ? index + 1 : null,
        installmentTotal: total > 1 ? total : null,
      })),
    )
    return
  }
  const status: FinanceEntry['status'] =
    draft.status === 'paid' || draft.status === 'review'
      ? draft.status
      : 'pending'
  const entries: Partial<FinanceEntry>[] = [
    { ...shared, id: draft.id, status, dueDate, competenceDate },
  ]
  for (let index = 1; index < recurrence; index++)
    entries.push({
      ...shared,
      id: crypto.randomUUID(),
      status: 'pending',
      dueDate: shiftIsoMonths(dueDate, index),
      competenceDate: shiftIsoMonths(competenceDate, index),
    })
  emit('save', entries)
}
function onDelete() {
  if (props.busy) return
  if (!draft.id) {
    localError.value = 'Nenhum lançamento selecionado para excluir.'
    return
  }
  emit('delete', draft.id)
}
</script>

<style scoped>
.entry-editor fieldset {
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
}
.entry-editor__amount :deep(input) {
  height: 56px;
  font-size: 1.75rem;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.entry-editor__summary {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--ds-space-3);
  padding: var(--ds-space-3) var(--ds-space-4);
  border-radius: var(--radius-sm);
  background: var(--bg2);
}
.entry-editor__accounts {
  display: grid;
  gap: var(--ds-space-2);
  min-width: 0;
}
.entry-editor__label {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--text);
}
.entry-editor__chips {
  display: flex;
  gap: var(--ds-space-2);
  overflow-x: auto;
  padding-bottom: 2px;
  scrollbar-width: thin;
}
.entry-editor__chip {
  flex: none;
  min-height: 44px;
  border-radius: 999px;
}
.entry-editor__hint {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--text2);
}
.entry-editor__error {
  margin: 0;
  font-size: 0.8125rem;
  color: var(--ds-text-danger);
}
.entry-editor__details {
  padding-top: var(--ds-space-3);
  border-top: var(--border-width) solid var(--border);
}
.entry-editor__advanced {
  margin-top: var(--ds-space-3);
}
.entry-editor__delete {
  justify-self: start;
}
.entry-editor__footer {
  display: flex;
  align-items: center;
  gap: var(--ds-space-3);
}
.entry-editor__spacer {
  flex: 1;
}
@media (max-width: 360px) {
  .entry-editor :deep(.ds-form-row) {
    grid-template-columns: 1fr;
  }
}
</style>
