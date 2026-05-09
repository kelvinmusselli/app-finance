import { describe, it, expect } from 'vitest'
import { createInitialState, financeReducer } from './financeReducer.js'
import {
  selectCurrentPeriod,
  selectTotals,
  selectExpensesByCategory,
  selectDailySeries
} from './selectors.js'

const NOW = new Date(2026, 4, 8) // 08/05/2026

function buildState() {
  let s = createInitialState()
  s = financeReducer(s, { type: 'SET_START_DAY', payload: 1 })
  s = financeReducer(s, { type: 'ADD_TRANSACTION', payload: {
    id: 't1', type: 'income', amount: 5000, categoryId: 'cat-salario', date: '2026-05-05T12:00:00.000Z'
  }})
  s = financeReducer(s, { type: 'ADD_TRANSACTION', payload: {
    id: 't2', type: 'expense', amount: 200, categoryId: 'cat-alimentacao', date: '2026-05-06T12:00:00.000Z'
  }})
  s = financeReducer(s, { type: 'ADD_TRANSACTION', payload: {
    id: 't3', type: 'expense', amount: 100, categoryId: 'cat-alimentacao', date: '2026-05-07T12:00:00.000Z'
  }})
  // Fora do período
  s = financeReducer(s, { type: 'ADD_TRANSACTION', payload: {
    id: 't4', type: 'expense', amount: 999, categoryId: 'cat-transporte', date: '2026-04-15T12:00:00.000Z'
  }})
  return s
}

describe('selectors', () => {
  it('totals soma apenas dentro do período', () => {
    const s = buildState()
    const period = selectCurrentPeriod(s, NOW)
    const totals = selectTotals(s, period)
    expect(totals.income).toBe(5000)
    expect(totals.expense).toBe(300)
    expect(totals.balance).toBe(4700)
    expect(totals.count).toBe(3)
  })

  it('expensesByCategory agrega por categoria e ordena desc', () => {
    const s = buildState()
    const period = selectCurrentPeriod(s, NOW)
    const list = selectExpensesByCategory(s, period)
    expect(list[0].categoryId).toBe('cat-alimentacao')
    expect(list[0].total).toBe(300)
    expect(list.length).toBe(1) // transporte está fora do período
  })

  it('dailySeries inclui todos os dias do período', () => {
    const s = buildState()
    const period = selectCurrentPeriod(s, NOW)
    const days = selectDailySeries(s, period)
    expect(days.length).toBeGreaterThanOrEqual(28)
    const dia6 = days.find((d) => d.day === '2026-05-06')
    expect(dia6.expense).toBe(200)
  })
})
