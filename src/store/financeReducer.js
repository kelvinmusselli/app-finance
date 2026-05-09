/**
 * Reducer puro para o estado financeiro. Separado da Context para
 * permitir testes unitários determinísticos.
 */
import { uid } from '../utils/id.js'
import { clampStartDay } from '../utils/period.js'

export const DEFAULT_CATEGORIES = [
  { id: 'cat-alimentacao', name: 'Alimentação', icon: '🍽️', color: '#f97316', kind: 'expense' },
  { id: 'cat-transporte', name: 'Transporte', icon: '🚌', color: '#0ea5e9', kind: 'expense' },
  { id: 'cat-moradia', name: 'Moradia', icon: '🏠', color: '#8b5cf6', kind: 'expense' },
  { id: 'cat-lazer', name: 'Lazer', icon: '🎮', color: '#ec4899', kind: 'expense' },
  { id: 'cat-saude', name: 'Saúde', icon: '💊', color: '#22c55e', kind: 'expense' },
  { id: 'cat-educacao', name: 'Educação', icon: '📚', color: '#eab308', kind: 'expense' },
  { id: 'cat-compras', name: 'Compras', icon: '🛍️', color: '#f43f5e', kind: 'expense' },
  { id: 'cat-contas', name: 'Contas/Assinaturas', icon: '🧾', color: '#64748b', kind: 'expense' },
  { id: 'cat-investimentos', name: 'Investimentos', icon: '📈', color: '#14b8a6', kind: 'expense' },
  { id: 'cat-salario', name: 'Salário', icon: '💼', color: '#16a34a', kind: 'income' },
  { id: 'cat-freela', name: 'Freelance', icon: '💻', color: '#0d9488', kind: 'income' },
  { id: 'cat-outros', name: 'Outros', icon: '✨', color: '#6366f1', kind: 'both' }
]

export function createInitialState() {
  return {
    startDay: 1,
    transactions: [], // {id, type:'income'|'expense', amount, categoryId, description, date(ISO), createdAt}
    categories: DEFAULT_CATEGORIES,
    reminders: [], // {id, title, body, when(ISO), recurrence:'none'|'daily'|'weekly'|'monthly', enabled, createdAt}
    theme: 'system' // 'light' | 'dark' | 'system'
  }
}

export function financeReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return mergeState(createInitialState(), action.payload)

    case 'SET_START_DAY':
      return { ...state, startDay: clampStartDay(action.payload) }

    case 'ADD_TRANSACTION': {
      const t = action.payload
      const tx = {
        id: t.id || uid(),
        type: t.type === 'income' ? 'income' : 'expense',
        amount: Math.abs(Number(t.amount) || 0),
        categoryId: t.categoryId || 'cat-outros',
        description: (t.description || '').trim(),
        date: t.date || new Date().toISOString(),
        createdAt: t.createdAt || new Date().toISOString()
      }
      return { ...state, transactions: [tx, ...state.transactions] }
    }

    case 'REMOVE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.filter((t) => t.id !== action.payload)
      }

    case 'UPDATE_TRANSACTION':
      return {
        ...state,
        transactions: state.transactions.map((t) =>
          t.id === action.payload.id ? { ...t, ...action.payload.changes } : t
        )
      }

    case 'ADD_CATEGORY': {
      const c = action.payload
      const cat = {
        id: c.id || 'cat-' + uid(),
        name: c.name.trim(),
        icon: c.icon || '🏷️',
        color: c.color || '#64748b',
        kind: c.kind || 'expense'
      }
      if (state.categories.some((existing) => existing.name.toLowerCase() === cat.name.toLowerCase())) {
        return state
      }
      return { ...state, categories: [...state.categories, cat] }
    }

    case 'REMOVE_CATEGORY': {
      const id = action.payload
      // Não deixar deletar categoria default "Outros" para não quebrar fallback
      if (id === 'cat-outros') return state
      return {
        ...state,
        categories: state.categories.filter((c) => c.id !== id),
        // Reapontar transações órfãs para 'cat-outros'
        transactions: state.transactions.map((t) =>
          t.categoryId === id ? { ...t, categoryId: 'cat-outros' } : t
        )
      }
    }

    case 'ADD_REMINDER': {
      const r = action.payload
      const reminder = {
        id: r.id || uid(),
        title: (r.title || 'Lembrete').trim(),
        body: (r.body || '').trim(),
        when: r.when || new Date().toISOString(),
        recurrence: r.recurrence || 'none',
        enabled: r.enabled !== false,
        createdAt: r.createdAt || new Date().toISOString()
      }
      return { ...state, reminders: [reminder, ...state.reminders] }
    }

    case 'REMOVE_REMINDER':
      return { ...state, reminders: state.reminders.filter((r) => r.id !== action.payload) }

    case 'TOGGLE_REMINDER':
      return {
        ...state,
        reminders: state.reminders.map((r) =>
          r.id === action.payload ? { ...r, enabled: !r.enabled } : r
        )
      }

    case 'SET_THEME':
      return { ...state, theme: action.payload }

    case 'RESET':
      return createInitialState()

    default:
      return state
  }
}

function mergeState(base, partial) {
  if (!partial || typeof partial !== 'object') return base
  return {
    ...base,
    ...partial,
    categories: Array.isArray(partial.categories) && partial.categories.length
      ? partial.categories
      : base.categories,
    transactions: Array.isArray(partial.transactions) ? partial.transactions : [],
    reminders: Array.isArray(partial.reminders) ? partial.reminders : []
  }
}
