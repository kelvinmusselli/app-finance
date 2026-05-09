import { useTheme } from '../store/ThemeContext.jsx'

export function Header({ title, subtitle, right }) {
  const { resolved, toggle } = useTheme()
  return (
    <header className="sticky top-0 z-30 backdrop-blur bg-white/80 dark:bg-slate-900/70 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-2xl mx-auto px-4 py-3 flex items-center gap-3">
        <div className="flex-1 min-w-0">
          <h1 className="text-lg font-bold tracking-tight truncate">{title}</h1>
          {subtitle && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{subtitle}</p>
          )}
        </div>
        {right}
        <button
          aria-label="Alternar tema"
          onClick={toggle}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200"
        >
          {resolved === 'dark' ? '🌙' : '☀️'}
        </button>
      </div>
    </header>
  )
}
