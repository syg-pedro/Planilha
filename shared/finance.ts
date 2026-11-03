import { addMonths, monthKey, parseIsoDate, toIsoDate, withDay } from './date'
import { sumMoney } from './money'
import type {
  Account,
  DashboardFilters,
  ExpensePaymentCycle,
  FinanceEntry,
  FinanceKpis,
  PeriodMode
} from './types'

export const applyFilters = (entries: FinanceEntry[], filters: DashboardFilters): FinanceEntry[] => {
  const now = new Date()
  const currentMonth = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1))
  const months = filters.range === 'year' ? 12 : filters.range === 'quarter' ? 3 : 1
  const end = new Date(Date.UTC(currentMonth.getUTCFullYear(), currentMonth.getUTCMonth() + months, 0))

  return entries.filter((entry) => {
    const sourceDate = filters.periodMode === 'competence' ? entry.competenceDate : entry.dueDate
    const date = parseIsoDate(sourceDate)
    if (date < currentMonth || date > end) {
      return false
    }
    if (
      filters.accountIds.length > 0 &&
      (!entry.accountId || !filters.accountIds.includes(entry.accountId))
    ) {
      return false
    }
    if (
      filters.categoryIds.length > 0 &&
      (!entry.categoryId || !filters.categoryIds.includes(entry.categoryId))
    ) {
      return false
    }
    return true
  })
}

export const excludeBenefitEntries = (entries: FinanceEntry[], accounts: Account[]): FinanceEntry[] => {
  const benefitIds = new Set(accounts.filter((a) => a.type === 'benefit').map((a) => a.id))
  return entries.filter((e) => !e.excludeFromCalc && (!e.accountId || !benefitIds.has(e.accountId)))
}

export const computeKpis = (entries: FinanceEntry[], accounts: Account[]): FinanceKpis => {
  const now = new Date()
  const seven = new Date(now)
  seven.setUTCDate(now.getUTCDate() + 7)

  const cashEntries = excludeBenefitEntries(entries, accounts)

  const totalIncome = sumMoney(
    cashEntries.filter((entry) => entry.kind === 'income').map((entry) => entry.amount)
  )

  const totalExpense = sumMoney(
    cashEntries.filter((entry) => entry.kind === 'expense').map((entry) => entry.amount)
  )

  const pendingAmount = sumMoney(
    cashEntries
      .filter((entry) => entry.status !== 'paid')
      .map((entry) => (entry.kind === 'expense' ? entry.amount : -entry.amount))
  )

  const upcoming7Days = sumMoney(
    cashEntries
      .filter((entry) => {
        const due = parseIsoDate(entry.dueDate)
        return due >= now && due <= seven && entry.status !== 'paid'
      })
      .map((entry) => (entry.kind === 'expense' ? entry.amount : 0))
  )

  const totalLimit = sumMoney(
    accounts
      .filter((account) => account.type === 'credit_card' && account.limitTotal)
      .map((account) => account.limitTotal ?? 0)
  )

  const cardExpenses = sumMoney(
    cashEntries
      .filter(
        (entry) =>
          entry.kind === 'expense' &&
          entry.accountId &&
          accounts.some((account) => account.id === entry.accountId && account.type === 'credit_card')
      )
      .map((entry) => entry.amount)
  )

  return {
    totalIncome,
    totalExpense,
    net: sumMoney([totalIncome, -totalExpense]),
    pendingAmount,
    upcoming7Days,
    cardsUsedPercent: totalLimit > 0 ? (cardExpenses / totalLimit) * 100 : 0
  }
}

export const buildExpensePaymentCycles = (
  entries: FinanceEntry[],
  accounts: Account[],
  now = new Date(),
  timezone = 'America/Sao_Paulo'
): ExpensePaymentCycle[] => {
  const dateParts = new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(now)
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    dateParts.find((item) => item.type === type)?.value ?? ''
  const currentMonth = `${part('year')}-${part('month')}`
  const year = Number(currentMonth.slice(0, 4))
  const month = Number(currentMonth.slice(5, 7))
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate()
  const cycles: ExpensePaymentCycle[] = [
    {
      id: 'first-half',
      startDay: 1,
      endDay: 15,
      pendingTotal: 0,
      pendingCount: 0,
      projectedBalanceImpact: 0
    },
    {
      id: 'second-half',
      startDay: 16,
      endDay: lastDay,
      pendingTotal: 0,
      pendingCount: 0,
      projectedBalanceImpact: 0
    }
  ]

  for (const entry of excludeBenefitEntries(entries, accounts)) {
    if (entry.kind !== 'expense' || entry.status === 'paid' || !entry.dueDate.startsWith(currentMonth)) {
      continue
    }
    const dueDay = Number(entry.dueDate.slice(8, 10))
    const cycle = dueDay <= 15 ? cycles[0] : cycles[1]
    if (!cycle || dueDay > cycle.endDay) {
      continue
    }
    cycle.pendingTotal = sumMoney([cycle.pendingTotal, entry.amount])
    cycle.pendingCount += 1
    cycle.projectedBalanceImpact = sumMoney([cycle.projectedBalanceImpact, -entry.amount])
  }

  return cycles
}

export const sortExpenseColumnTitlesByDueDate = (entries: FinanceEntry[]): string[] => {
  const firstDueDateByTitle = new Map<string, string>()

  for (const entry of entries) {
    if (entry.kind !== 'expense') continue
    const firstDueDate = firstDueDateByTitle.get(entry.title)
    if (!firstDueDate || entry.dueDate < firstDueDate) {
      firstDueDateByTitle.set(entry.title, entry.dueDate)
    }
  }

  return [...firstDueDateByTitle]
    .sort(
      ([firstTitle, firstDueDate], [secondTitle, secondDueDate]) =>
        firstDueDate.localeCompare(secondDueDate) || firstTitle.localeCompare(secondTitle, 'pt-BR')
    )
    .map(([title]) => title)
}

export const buildCashflowSeries = (
  entries: FinanceEntry[],
  periodMode: PeriodMode
): { month: string; income: number; expense: number; net: number }[] => {
  const map = new Map<string, { income: number; expense: number }>()

  for (const entry of entries) {
    const key = monthKey(periodMode === 'competence' ? entry.competenceDate : entry.dueDate)
    const current = map.get(key) ?? { income: 0, expense: 0 }
    if (entry.kind === 'income') {
      current.income = sumMoney([current.income, entry.amount])
    } else {
      current.expense = sumMoney([current.expense, entry.amount])
    }
    map.set(key, current)
  }

  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, values]) => ({
      month,
      income: values.income,
      expense: values.expense,
      net: sumMoney([values.income, -values.expense])
    }))
}

export const buildCategoryBreakdown = (entries: FinanceEntry[]): Record<string, number> => {
  const result: Record<string, number> = {}
  for (const entry of entries) {
    if (entry.kind !== 'expense') {
      continue
    }
    const key = entry.categoryId ?? 'sem-categoria'
    result[key] = sumMoney([result[key] ?? 0, entry.amount])
  }
  return result
}

export const buildCardBreakdown = (entries: FinanceEntry[]): Record<string, number> => {
  const result: Record<string, number> = {}
  for (const entry of entries) {
    if (entry.kind !== 'expense') {
      continue
    }
    const key = entry.accountId ?? 'sem-conta'
    result[key] = sumMoney([result[key] ?? 0, entry.amount])
  }
  return result
}

export const buildProjection = (
  entries: FinanceEntry[],
  periodMode: PeriodMode
): { month: string; balance: number }[] => {
  const cashflow = buildCashflowSeries(entries, periodMode)
  let running = 0
  return cashflow.map((item) => {
    running = sumMoney([running, item.net])
    return {
      month: item.month,
      balance: running
    }
  })
}

export const buildHeatmap = (entries: FinanceEntry[]): { day: number; month: string; value: number }[] => {
  return entries
    .filter((entry) => entry.kind === 'expense')
    .map((entry) => {
      const date = parseIsoDate(entry.dueDate)
      return {
        day: date.getUTCDate(),
        month: monthKey(entry.dueDate),
        value: entry.amount
      }
    })
}

export const cardPurchaseInstallments = (
  purchaseDate: string,
  total: number,
  count: number,
  closingDay: number | null,
  dueDay: number | null
): { dueDate: string; amount: number }[] => {
  const purchase = parseIsoDate(purchaseDate)
  const day = purchase.getUTCDate()
  const closingOffset = closingDay != null && day > closingDay ? 1 : 0
  const dueOffset = closingDay != null
    ? closingOffset + (dueDay != null && dueDay <= closingDay ? 1 : 0)
    : dueDay != null && dueDay < day ? 1 : 0
  const cents = Math.round(total * 100)
  const base = Math.floor(cents / count)
  const rest = cents - base * count
  return Array.from({ length: count }, (_, index) => ({
    dueDate: toIsoDate(withDay(addMonths(purchase, dueOffset + index), dueDay ?? day)),
    amount: (base + (index === 0 ? rest : 0)) / 100
  }))
}
