import { useState } from 'react'
import { useFinance } from '../store/FinanceContext.jsx'
import { useTheme } from '../store/ThemeContext.jsx'
import { Modal } from '../components/Modal.jsx'

export function Settings() {
  const { state, setStartDay, addCategory, removeCategory, reset } = useFinance()
  const { theme, setTheme } = useTheme()
  const [confirmReset, setConfirmReset] = useState(false)
  const [newCat, setNewCat] = useState({ name: '', icon: '🏷️', color: '#64748b', kind: 'expense' })

  function handleExport() {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `meudin-backup-${Date.now()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  function handleImport(e) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        localStorage.setItem('meudin:state:v1', JSON.stringify(parsed))
        window.location.reload()
      } catch (_) {
        alert('Arquivo inválido.')
      }
    }
    reader.readAsText(file)
  }

  return (
    <div className="space-y-4 pb-32">
      <section className="card p-4 space-y-3">
        <h3 className="font-bold">Período do mês</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Define em qual dia do mês começa o seu ciclo financeiro (ex.: dia do pagamento).
        </p>
        <label className="label" htmlFor="startDay">Dia de início (1 a 28)</label>
        <input
          id="startDay"
          type="number"
          min={1}
          max={28}
          value={state.startDay}
          onChange={(e) => setStartDay(Number(e.target.value))}
          className="input"
        />
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-bold">Aparência</h3>
        <div className="flex gap-2">
          {['light', 'dark', 'system'].map((t) => (
            <button
              key={t}
              onClick={() => setTheme(t)}
              aria-pressed={theme === t}
              className={`flex-1 py-2 rounded-lg text-sm font-medium ${
                theme === t
                  ? 'bg-brand-500 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {t === 'light' ? 'Claro' : t === 'dark' ? 'Escuro' : 'Sistema'}
            </button>
          ))}
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-bold">Categorias</h3>
        <ul className="grid grid-cols-2 gap-2">
          {state.categories.map((c) => (
            <li key={c.id} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
              <span className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: c.color + '22' }}>{c.icon}</span>
              <span className="flex-1 text-sm truncate">{c.name}</span>
              {c.id !== 'cat-outros' && (
                <button
                  aria-label={`Remover categoria ${c.name}`}
                  className="text-slate-400 hover:text-rose-500 text-sm"
                  onClick={() => removeCategory(c.id)}
                >
                  ×
                </button>
              )}
            </li>
          ))}
        </ul>
        <div className="grid grid-cols-2 gap-2 pt-2">
          <input
            className="input col-span-2"
            placeholder="Nome da categoria"
            value={newCat.name}
            onChange={(e) => setNewCat((s) => ({ ...s, name: e.target.value }))}
            aria-label="Nome da nova categoria"
          />
          <input
            className="input"
            placeholder="🏷️ ícone"
            value={newCat.icon}
            onChange={(e) => setNewCat((s) => ({ ...s, icon: e.target.value }))}
            aria-label="Ícone"
          />
          <input
            type="color"
            className="input h-[44px] p-1"
            value={newCat.color}
            onChange={(e) => setNewCat((s) => ({ ...s, color: e.target.value }))}
            aria-label="Cor"
          />
          <select
            className="input col-span-2"
            value={newCat.kind}
            onChange={(e) => setNewCat((s) => ({ ...s, kind: e.target.value }))}
            aria-label="Tipo da categoria"
          >
            <option value="expense">Despesa</option>
            <option value="income">Entrada</option>
            <option value="both">Ambos</option>
          </select>
          <button
            type="button"
            className="btn-primary col-span-2"
            disabled={!newCat.name.trim()}
            onClick={() => {
              addCategory(newCat)
              setNewCat({ name: '', icon: '🏷️', color: '#64748b', kind: 'expense' })
            }}
          >
            Adicionar categoria
          </button>
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-bold">Backup</h3>
        <div className="flex gap-2">
          <button onClick={handleExport} className="btn-ghost flex-1">⬇️ Exportar JSON</button>
          <label className="btn-ghost flex-1 cursor-pointer">
            ⬆️ Importar JSON
            <input type="file" accept="application/json" className="hidden" onChange={handleImport} />
          </label>
        </div>
      </section>

      <section className="card p-4 space-y-3">
        <h3 className="font-bold text-rose-500">Zona de risco</h3>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Apaga todas as transações, lembretes e categorias customizadas. Essa ação não pode ser desfeita.
        </p>
        <button onClick={() => setConfirmReset(true)} className="btn-danger w-full">
          Limpar cache e resetar conta
        </button>
      </section>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="Confirmar reset">
        <p className="text-sm text-slate-600 dark:text-slate-300">
          Tem certeza que deseja apagar todos os dados? Essa operação é irreversível.
        </p>
        <div className="flex gap-2 mt-4">
          <button onClick={() => setConfirmReset(false)} className="btn-ghost flex-1">Cancelar</button>
          <button
            onClick={() => {
              reset()
              setConfirmReset(false)
            }}
            className="btn-danger flex-1"
          >
            Sim, apagar tudo
          </button>
        </div>
      </Modal>

      <p className="text-center text-xs text-slate-400 pt-4">MeuDin v1.0 — feito com ♥</p>
    </div>
  )
}
