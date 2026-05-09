import { useMemo, useState } from 'react'
import { useFinance } from '../store/FinanceContext.jsx'
import { TransactionItem } from '../components/TransactionItem.jsx'
import { formatCurrency } from '../utils/format.js'
import { formatPeriodLabel } from '../utils/period.js'

export function Transactions({ onNew }) {
  const { state, period, transactionsInPeriod, removeTransaction, totals } = useFinance()
  const [filter, setFilter] = useState('all') // all | income | expense
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    return transactionsInPeriod
      .filter((t) => (filter === 'all' ? true : t.type === filter))
      .filter((t) => {
        if (!query.trim()) return true
        const q = query.toLowerCase()
        const cat = state.categories.find((c) => c.id === t.categoryId)
        return (t.description || '').toLowerCase().includes(q) ||
          (cat?.name || '').toLowerCase().includes(q)
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date))
  }, [transactionsInPeriod, filter, query, state.categories])

  return (
    <div className="space-y-4 pb-32">
      <section className="card p-4">
        <p className="text-xs text-slate-500 dark:text-slate-400">{formatPeriodLabel(period)}</p>
        <div className="grid grid-cols-3 gap-2 mt-3 text-center">
          <Stat label="Saldo" value={formatCurrency(totals.balance)} tone={totals.balance >= 0 ? 'pos' : 'neg'} />
          <Stat label="Entradas" value={formatCurrency(totals.income)} tone="pos" />
          <Stat label="Despesas" value={formatCurrency(totals.expense)} tone="neg" />
        </div>
      </section>

      <section className="card p-3">
        <div className="flex gap-2">
          {[
            { id: 'all', label: 'Tudo' },
            { id: 'expense', label: 'Despesas' },
            { id: 'income', label: 'Entradas' }
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium ${
                filter === f.id
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          placeholder="Buscar por descrição ou categoria"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="input mt-3"
          aria-label="Buscar transações"
        />
      </section>

      <section className="card p-2">
        {list.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhuma transação encontrada neste período.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800" data-testid="transactions-list">
            {list.map((t) => (
              <TransactionItem
                key={t.id}
                tx={t}
                category={state.categories.find((c) => c.id === t.categoryId)}
                onDelete={removeTransaction}
              />
            ))}
          </ul>
        )}
      </section>

      <button
        onClick={onNew}
        className="fixed bottom-24 right-4 z-20 w-14 h-14 rounded-full bg-brand-500 hover:bg-brand-600 text-white text-3xl shadow-lg flex items-center justify-center"
        aria-label="Adicionar transação"
      >
        +
      </button>
    </div>
  )
}

function Stat({ label, value, tone }) {
  const color = tone === 'pos' ? 'text-brand-600 dark:text-brand-300' : tone === 'neg' ? 'text-rose-500' : ''
  return (
    <div>
      <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`font-bold ${color}`}>{value}</p>
    </div>
  )
}
