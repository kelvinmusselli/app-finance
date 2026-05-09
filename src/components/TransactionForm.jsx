import { useState } from 'react'
import { CategoryPicker } from './CategoryPicker.jsx'
import { parseAmount } from '../utils/format.js'
import { toDayKey } from '../utils/period.js'

export function TransactionForm({ categories, onSubmit, onCancel, defaultType = 'expense' }) {
  const [type, setType] = useState(defaultType)
  const [amount, setAmount] = useState('')
  const [description, setDescription] = useState('')
  const [date, setDate] = useState(toDayKey(new Date()))
  const [categoryId, setCategoryId] = useState(
    categories.find((c) => c.kind === defaultType)?.id || 'cat-outros'
  )
  const [error, setError] = useState('')

  function submit(e) {
    e.preventDefault()
    const value = parseAmount(amount)
    if (value <= 0) {
      setError('Informe um valor maior que zero.')
      return
    }
    setError('')
    onSubmit({
      type,
      amount: value,
      description,
      categoryId,
      date: new Date(date + 'T12:00:00').toISOString()
    })
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Formulário de transação">
      <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-slate-100 dark:bg-slate-800">
        <button
          type="button"
          onClick={() => {
            setType('expense')
            setCategoryId(categories.find((c) => c.kind === 'expense')?.id || 'cat-outros')
          }}
          aria-pressed={type === 'expense'}
          className={`py-2 rounded-lg font-semibold ${
            type === 'expense' ? 'bg-rose-500 text-white shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Despesa
        </button>
        <button
          type="button"
          onClick={() => {
            setType('income')
            setCategoryId(categories.find((c) => c.kind === 'income')?.id || 'cat-outros')
          }}
          aria-pressed={type === 'income'}
          className={`py-2 rounded-lg font-semibold ${
            type === 'income' ? 'bg-brand-500 text-white shadow' : 'text-slate-600 dark:text-slate-300'
          }`}
        >
          Entrada
        </button>
      </div>

      <div>
        <label className="label" htmlFor="amount">Valor (R$)</label>
        <input
          id="amount"
          inputMode="decimal"
          autoFocus
          className="input text-2xl font-bold"
          placeholder="0,00"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        {error && <p role="alert" className="text-sm text-rose-500 mt-1">{error}</p>}
      </div>

      <div>
        <label className="label" htmlFor="description">Descrição</label>
        <input
          id="description"
          className="input"
          placeholder="Ex.: Almoço, Uber, Netflix..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </div>

      <div>
        <label className="label" htmlFor="date">Data</label>
        <input
          id="date"
          type="date"
          className="input"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
      </div>

      <div>
        <span className="label">Categoria</span>
        <CategoryPicker
          categories={categories}
          value={categoryId}
          onChange={setCategoryId}
          kind={type}
        />
      </div>

      <div className="flex gap-2 pt-2">
        {onCancel && (
          <button type="button" onClick={onCancel} className="btn-ghost flex-1">
            Cancelar
          </button>
        )}
        <button type="submit" className="btn-primary flex-1">
          Salvar
        </button>
      </div>
    </form>
  )
}
