import { formatCurrency, formatShortDate } from '../utils/format.js'

export function TransactionItem({ tx, category, onDelete }) {
  const isIncome = tx.type === 'income'
  return (
    <li
      className="flex items-center gap-3 py-3 px-3 hover:bg-slate-50 dark:hover:bg-slate-800/60 rounded-xl"
      data-testid="transaction-item"
    >
      <div
        className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
        style={{ backgroundColor: (category?.color || '#94a3b8') + '22' }}
      >
        <span aria-hidden="true">{category?.icon || '❔'}</span>
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium truncate">{tx.description || category?.name || 'Sem descrição'}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {category?.name} · {formatShortDate(tx.date)}
        </p>
      </div>
      <span className={`font-semibold ${isIncome ? 'text-brand-600 dark:text-brand-300' : 'text-rose-500'}`}>
        {isIncome ? '+' : '-'} {formatCurrency(tx.amount)}
      </span>
      <button
        aria-label={`Apagar transação ${tx.description || category?.name || ''}`.trim()}
        onClick={() => onDelete(tx.id)}
        className="p-2 text-slate-400 hover:text-rose-500"
      >
        🗑️
      </button>
    </li>
  )
}
