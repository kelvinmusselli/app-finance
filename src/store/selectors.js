import { getCurrentPeriod, isInPeriod, eachDayKey, toDayKey } from '../utils/period.js'

export function selectCurrentPeriod(state, now = new Date()) {
  return getCurrentPeriod(state.startDay, now)
}

export function selectTransactionsInPeriod(state, period) {
  return state.transactions.filter((t) => isInPeriod(t.date, period))
}

export function selectTotals(state, period) {
  const inPeriod = selectTransactionsInPeriod(state, period)
  let income = 0
  let expense = 0
  for (const t of inPeriod) {
    if (t.type === 'income') income += t.amount
    else expense += t.amount
  }
  return { income, expense, balance: income - expense, count: inPeriod.length }
}

export function selectExpensesByCategory(state, period) {
  const list = selectTransactionsInPeriod(state, period).filter((t) => t.type === 'expense')
  const map = new Map()
  for (const t of list) {
    map.set(t.categoryId, (map.get(t.categoryId) || 0) + t.amount)
  }
  return [...map.entries()].map(([categoryId, total]) => {
    const cat = state.categories.find((c) => c.id === categoryId) || {
      id: categoryId, name: 'Sem categoria', color: '#94a3b8', icon: '❔'
    }
    return { categoryId, name: cat.name, color: cat.color, icon: cat.icon, total }
  }).sort((a, b) => b.total - a.total)
}

export function selectDailySeries(state, period) {
  const days = eachDayKey(period)
  const byDay = new Map(days.map((k) => [k, { day: k, income: 0, expense: 0 }]))
  for (const t of selectTransactionsInPeriod(state, period)) {
    const k = toDayKey(t.date)
    if (!byDay.has(k)) continue
    const entry = byDay.get(k)
    if (t.type === 'income') entry.income += t.amount
    else entry.expense += t.amount
  }
  return [...byDay.values()]
}
