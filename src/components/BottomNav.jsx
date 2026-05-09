const TABS = [
  { id: 'dashboard', label: 'Início', icon: '🏠' },
  { id: 'transactions', label: 'Transações', icon: '💸' },
  { id: 'reminders', label: 'Lembretes', icon: '🔔' },
  { id: 'settings', label: 'Ajustes', icon: '⚙️' }
]

export function BottomNav({ active, onChange }) {
  return (
    <nav
      role="navigation"
      aria-label="Navegação principal"
      className="fixed bottom-0 inset-x-0 z-30 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur"
    >
      <ul className="max-w-2xl mx-auto grid grid-cols-4">
        {TABS.map((tab) => {
          const isActive = active === tab.id
          return (
            <li key={tab.id}>
              <button
                type="button"
                onClick={() => onChange(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full py-2.5 flex flex-col items-center text-xs font-medium transition ${
                  isActive
                    ? 'text-brand-600 dark:text-brand-300'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                <span className="text-xl leading-none" aria-hidden="true">{tab.icon}</span>
                <span className="mt-0.5">{tab.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
      <div className="h-[env(safe-area-inset-bottom)]" />
    </nav>
  )
}
