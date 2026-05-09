import { describe, it, expect } from 'vitest'
import { financeReducer, createInitialState, DEFAULT_CATEGORIES } from './financeReducer.js'

describe('financeReducer', () => {
  it('estado inicial tem categorias e listas vazias', () => {
    const s = createInitialState()
    expect(s.transactions).toEqual([])
    expect(s.reminders).toEqual([])
    expect(s.categories.length).toBe(DEFAULT_CATEGORIES.length)
    expect(s.startDay).toBe(1)
  })

  it('SET_START_DAY clampa entre 1 e 28', () => {
    const s = financeReducer(createInitialState(), { type: 'SET_START_DAY', payload: 99 })
    expect(s.startDay).toBe(28)
  })

  it('ADD_TRANSACTION normaliza valor para positivo e gera id', () => {
    const s = financeReducer(createInitialState(), {
      type: 'ADD_TRANSACTION',
      payload: { type: 'expense', amount: -50, categoryId: 'cat-alimentacao', date: '2026-05-08T12:00:00.000Z' }
    })
    expect(s.transactions).toHaveLength(1)
    expect(s.transactions[0].amount).toBe(50)
    expect(s.transactions[0].id).toBeDefined()
  })

  it('REMOVE_TRANSACTION remove pelo id', () => {
    let s = financeReducer(createInitialState(), {
      type: 'ADD_TRANSACTION',
      payload: { id: 't1', type: 'income', amount: 100 }
    })
    s = financeReducer(s, { type: 'REMOVE_TRANSACTION', payload: 't1' })
    expect(s.transactions).toHaveLength(0)
  })

  it('UPDATE_TRANSACTION aplica changes', () => {
    let s = financeReducer(createInitialState(), {
      type: 'ADD_TRANSACTION', payload: { id: 't1', type: 'expense', amount: 10 }
    })
    s = financeReducer(s, { type: 'UPDATE_TRANSACTION', payload: { id: 't1', changes: { amount: 99 } } })
    expect(s.transactions[0].amount).toBe(99)
  })

  it('ADD_CATEGORY recusa nomes duplicados (case-insensitive)', () => {
    let s = financeReducer(createInitialState(), {
      type: 'ADD_CATEGORY', payload: { name: 'alimentação' }
    })
    expect(s.categories.length).toBe(DEFAULT_CATEGORIES.length)
  })

  it('REMOVE_CATEGORY reaponta transações para cat-outros', () => {
    let s = createInitialState()
    s = financeReducer(s, { type: 'ADD_CATEGORY', payload: { id: 'cat-x', name: 'X', kind: 'expense' } })
    s = financeReducer(s, { type: 'ADD_TRANSACTION', payload: { id: 't1', type: 'expense', amount: 5, categoryId: 'cat-x' } })
    s = financeReducer(s, { type: 'REMOVE_CATEGORY', payload: 'cat-x' })
    expect(s.categories.find((c) => c.id === 'cat-x')).toBeUndefined()
    expect(s.transactions[0].categoryId).toBe('cat-outros')
  })

  it('REMOVE_CATEGORY não apaga cat-outros', () => {
    const s = financeReducer(createInitialState(), { type: 'REMOVE_CATEGORY', payload: 'cat-outros' })
    expect(s.categories.some((c) => c.id === 'cat-outros')).toBe(true)
  })

  it('ADD/REMOVE/TOGGLE_REMINDER funcionam', () => {
    let s = createInitialState()
    s = financeReducer(s, { type: 'ADD_REMINDER', payload: { id: 'r1', title: 'X' } })
    expect(s.reminders[0].enabled).toBe(true)
    s = financeReducer(s, { type: 'TOGGLE_REMINDER', payload: 'r1' })
    expect(s.reminders[0].enabled).toBe(false)
    s = financeReducer(s, { type: 'REMOVE_REMINDER', payload: 'r1' })
    expect(s.reminders).toHaveLength(0)
  })

  it('RESET volta ao estado inicial', () => {
    let s = createInitialState()
    s = financeReducer(s, { type: 'ADD_TRANSACTION', payload: { type: 'income', amount: 10 } })
    s = financeReducer(s, { type: 'RESET' })
    expect(s.transactions).toHaveLength(0)
    expect(s.startDay).toBe(1)
  })

  it('HYDRATE preserva categorias se array vier vazio', () => {
    const s = financeReducer(createInitialState(), { type: 'HYDRATE', payload: { categories: [], transactions: [] } })
    expect(s.categories.length).toBe(DEFAULT_CATEGORIES.length)
  })
})
