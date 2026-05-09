import { useFinance } from '../store/FinanceContext.jsx'
import { formatCurrency, formatShortDate } from '../utils/format.js'
import { formatPeriodLabel } from '../utils/period.js'
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid, Legend } from 'recharts'

export function Dashboard({ onNew }) {
  const { state, period, totals, transactionsInPeriod, expensesByCategory, dailySeries } = useFinance()
  const balanceClass = totals.balance >= 0 ? 'text-brand-600 dark:text-brand-300' : 'text-rose-500'

  return (
    <div className="space-y-4 pb-32">
      <section className="card p-5 bg-gradient-to-br from-brand-500 to-brand-700 text-white">
        <p className="text-xs uppercase tracking-wider opacity-90">Saldo do período</p>
        <p className="text-xs opacity-80">{formatPeriodLabel(period)}</p>
        <p className={`text-4xl font-extrabold mt-2`} data-testid="dashboard-balance">{formatCurrency(totals.balance)}</p>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="bg-white/15 rounded-xl p-3">
            <p className="text-xs opacity-90">Entradas</p>
            <p className="font-bold" data-testid="dashboard-income">{formatCurrency(totals.income)}</p>
          </div>
          <div className="bg-white/15 rounded-xl p-3">
            <p className="text-xs opacity-90">Despesas</p>
            <p className="font-bold" data-testid="dashboard-expense">{formatCurrency(totals.expense)}</p>
          </div>
        </div>
        <button onClick={onNew} className="mt-4 w-full bg-white text-brand-700 font-bold rounded-xl py-2.5 shadow-sm hover:bg-brand-50">
          + Nova transação
        </button>
      </section>

      <section className="card p-4">
        <h3 className="font-bold mb-2">Despesas por categoria</h3>
        {expensesByCategory.length === 0 ? (
          <EmptyChart message="Nenhuma despesa no período." />
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <PieChart>
                <Pie
                  data={expensesByCategory}
                  dataKey="total"
                  nameKey="name"
                  innerRadius={50}
                  outerRadius={80}
                  paddingAngle={2}
                >
                  {expensesByCategory.map((c) => (
                    <Cell key={c.categoryId} fill={c.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Legend
                  wrapperStyle={{ fontSize: 12 }}
                  formatter={(value) => <span className="text-slate-700 dark:text-slate-200">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="card p-4">
        <h3 className="font-bold mb-2">Movimento diário</h3>
        {dailySeries.every((d) => d.income === 0 && d.expense === 0) ? (
          <EmptyChart message="Nenhuma movimentação no período." />
        ) : (
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={dailySeries}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                <XAxis dataKey="day" tickFormatter={(d) => formatShortDate(d)} fontSize={11} />
                <YAxis fontSize={11} />
                <Tooltip
                  formatter={(v) => formatCurrency(v)}
                  labelFormatter={(d) => formatShortDate(d)}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar name="Entradas" dataKey="income" fill="#1f9b5d" radius={[6,6,0,0]} />
                <Bar name="Despesas" dataKey="expense" fill="#ef4444" radius={[6,6,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <section className="card p-4">
        <h3 className="font-bold mb-2">Últimos lançamentos</h3>
        {transactionsInPeriod.length === 0 ? (
          <p className="text-sm text-slate-500 dark:text-slate-400">Nada por aqui ainda. Comece adicionando uma transação.</p>
        ) : (
          <ul className="divide-y divide-slate-200 dark:divide-slate-800">
            {transactionsInPeriod.slice(0, 5).map((t) => {
              const cat = state.categories.find((c) => c.id === t.categoryId)
              return (
                <li key={t.id} className="py-2 flex items-center gap-3">
                  <span className="w-9 h-9 rounded-full flex items-center justify-center text-base"
                    style={{ backgroundColor: (cat?.color || '#94a3b8') + '22' }}>
                    {cat?.icon || '❔'}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{t.description || cat?.name}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{cat?.name} · {formatShortDate(t.date)}</p>
                  </div>
                  <span className={`font-semibold ${t.type === 'income' ? 'text-brand-600 dark:text-brand-300' : 'text-rose-500'}`}>
                    {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
                  </span>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </div>
  )
}

function EmptyChart({ message }) {
  return (
    <div className="h-40 flex items-center justify-center text-sm text-slate-400">
      {message}
    </div>
  )
}
