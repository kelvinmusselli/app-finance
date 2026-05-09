import { useEffect, useState } from 'react'
import { useFinance } from '../store/FinanceContext.jsx'
import { ensureNotificationPermission, scheduleNotificationViaSW, showLocalNotification } from '../utils/notifications.js'
import { formatDate } from '../utils/format.js'
import { toDayKey } from '../utils/period.js'

export function Reminders() {
  const { state, addReminder, removeReminder, toggleReminder } = useFinance()
  const [permission, setPermission] = useState(typeof Notification !== 'undefined' ? Notification.permission : 'unsupported')
  const [draft, setDraft] = useState({
    title: 'Pagar conta',
    body: '',
    date: toDayKey(new Date()),
    time: '09:00',
    recurrence: 'none'
  })

  useEffect(() => {
    // Reagendar lembretes ativos quando a tela monta
    state.reminders.filter((r) => r.enabled).forEach((r) => {
      if (new Date(r.when).getTime() > Date.now()) {
        scheduleNotificationViaSW(r.title, r.body, r.when)
      }
    })
  }, [state.reminders])

  async function requestPermission() {
    const result = await ensureNotificationPermission()
    setPermission(result)
  }

  async function submit(e) {
    e.preventDefault()
    if (!draft.title.trim()) return
    const when = new Date(`${draft.date}T${draft.time}:00`).toISOString()
    const reminder = {
      title: draft.title,
      body: draft.body,
      when,
      recurrence: draft.recurrence
    }
    addReminder(reminder)
    if (permission === 'granted') {
      const delegated = await scheduleNotificationViaSW(reminder.title, reminder.body, when)
      if (!delegated) {
        const ms = Math.max(0, new Date(when).getTime() - Date.now())
        setTimeout(() => showLocalNotification(reminder.title, reminder.body), ms)
      }
    }
    setDraft((s) => ({ ...s, title: '', body: '' }))
  }

  return (
    <div className="space-y-4 pb-32">
      {permission !== 'granted' && (
        <section className="card p-4 bg-amber-50 dark:bg-amber-900/30 border-amber-200 dark:border-amber-700">
          <h3 className="font-bold">Ative as notificações</h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            {permission === 'denied'
              ? 'As notificações estão bloqueadas. Habilite manualmente nas configurações do navegador.'
              : 'Permita o envio de notificações para receber lembretes de contas e metas.'}
          </p>
          {permission !== 'denied' && (
            <button onClick={requestPermission} className="btn-primary mt-3">
              Permitir notificações
            </button>
          )}
        </section>
      )}

      <section className="card p-4">
        <h3 className="font-bold mb-3">Novo lembrete</h3>
        <form onSubmit={submit} className="space-y-3">
          <div>
            <label className="label" htmlFor="rTitle">Título</label>
            <input
              id="rTitle"
              className="input"
              value={draft.title}
              onChange={(e) => setDraft((s) => ({ ...s, title: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="label" htmlFor="rBody">Mensagem</label>
            <input
              id="rBody"
              className="input"
              placeholder="Detalhes (opcional)"
              value={draft.body}
              onChange={(e) => setDraft((s) => ({ ...s, body: e.target.value }))}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label" htmlFor="rDate">Data</label>
              <input
                id="rDate"
                type="date"
                className="input"
                value={draft.date}
                onChange={(e) => setDraft((s) => ({ ...s, date: e.target.value }))}
              />
            </div>
            <div>
              <label className="label" htmlFor="rTime">Horário</label>
              <input
                id="rTime"
                type="time"
                className="input"
                value={draft.time}
                onChange={(e) => setDraft((s) => ({ ...s, time: e.target.value }))}
              />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="rRec">Repetição</label>
            <select
              id="rRec"
              className="input"
              value={draft.recurrence}
              onChange={(e) => setDraft((s) => ({ ...s, recurrence: e.target.value }))}
            >
              <option value="none">Apenas uma vez</option>
              <option value="daily">Diário</option>
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensal</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full">Adicionar lembrete</button>
        </form>
      </section>

      <section className="card p-3">
        <h3 className="font-bold p-2">Próximos lembretes</h3>
        {state.reminders.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-500 dark:text-slate-400">Nenhum lembrete ainda.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {state.reminders.map((r) => (
              <li key={r.id} className="p-3 flex items-center gap-3">
                <span className="text-xl" aria-hidden="true">🔔</span>
                <div className="flex-1 min-w-0">
                  <p className={`font-medium truncate ${r.enabled ? '' : 'line-through text-slate-400'}`}>{r.title}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {formatDate(r.when)} {r.recurrence !== 'none' ? `· ${r.recurrence}` : ''}
                    {r.body ? ` · ${r.body}` : ''}
                  </p>
                </div>
                <button
                  aria-label={`${r.enabled ? 'Desativar' : 'Ativar'} lembrete ${r.title}`}
                  onClick={() => toggleReminder(r.id)}
                  className="text-sm px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800"
                >
                  {r.enabled ? 'Ativo' : 'Pausado'}
                </button>
                <button
                  aria-label={`Apagar lembrete ${r.title}`}
                  onClick={() => removeReminder(r.id)}
                  className="text-slate-400 hover:text-rose-500"
                >
                  🗑️
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
