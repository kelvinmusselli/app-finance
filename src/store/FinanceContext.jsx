import { createContext, useContext, useEffect, useMemo, useReducer, useCallback } from 'react'
import { financeReducer, createInitialState } from './financeReducer.js'
import { loadState, saveState, clearState } from '../utils/storage.js'
import {
  selectCurrentPeriod,
  selectTotals,
  selectExpensesByCategory,
  selectDailySeries,
  selectTransactionsInPeriod
} from './selectors.js'

const FinanceContext = createContext(null)

export function FinanceProvider({ children, initialState }) {
  const [state, dispatch] = useReducer(
    financeReducer,
    initialState || createInitialState(),
    (initial) => {
      if (initialState) return initial
      const stored = loadState()
      if (stored) return financeReducer(initial, { type: 'HYDRATE', payload: stored })
      return initial
    }
  )

  // Persistir
  useEffect(() => {
    saveState(state)
  }, [state])

  const addTransaction = useCallback((tx) => dispatch({ type: 'ADD_TRANSACTION', payload: tx }), [])
  const removeTransaction = useCallback((id) => dispatch({ type: 'REMOVE_TRANSACTION', payload: id }), [])
  const updateTransaction = useCallback((id, changes) =>
    dispatch({ type: 'UPDATE_TRANSACTION', payload: { id, changes } }), [])
  const setStartDay = useCallback((d) => dispatch({ type: 'SET_START_DAY', payload: d }), [])
  const addCategory = useCallback((c) => dispatch({ type: 'ADD_CATEGORY', payload: c }), [])
  const removeCategory = useCallback((id) => dispatch({ type: 'REMOVE_CATEGORY', payload: id }), [])
  const addReminder = useCallback((r) => dispatch({ type: 'ADD_REMINDER', payload: r }), [])
  const removeReminder = useCallback((id) => dispatch({ type: 'REMOVE_REMINDER', payload: id }), [])
  const toggleReminder = useCallback((id) => dispatch({ type: 'TOGGLE_REMINDER', payload: id }), [])
  const reset = useCallback(() => {
    clearState()
    dispatch({ type: 'RESET' })
  }, [])

  const period = useMemo(() => selectCurrentPeriod(state), [state])
  const totals = useMemo(() => selectTotals(state, period), [state, period])
  const transactionsInPeriod = useMemo(
    () => selectTransactionsInPeriod(state, period),
    [state, period]
  )
  const expensesByCategory = useMemo(
    () => selectExpensesByCategory(state, period),
    [state, period]
  )
  const dailySeries = useMemo(() => selectDailySeries(state, period), [state, period])

  const value = {
    state,
    period,
    totals,
    transactionsInPeriod,
    expensesByCategory,
    dailySeries,
    addTransaction,
    removeTransaction,
    updateTransaction,
    setStartDay,
    addCategory,
    removeCategory,
    addReminder,
    removeReminder,
    toggleReminder,
    reset
  }

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>
}

export function useFinance() {
  const ctx = useContext(FinanceContext)
  if (!ctx) throw new Error('useFinance deve ser usado dentro de FinanceProvider')
  return ctx
}
