export function CategoryPicker({ categories, value, onChange, kind }) {
  const filtered = categories.filter((c) => c.kind === kind || c.kind === 'both')
  return (
    <div className="grid grid-cols-4 gap-2">
      {filtered.map((c) => {
        const active = value === c.id
        return (
          <button
            type="button"
            key={c.id}
            onClick={() => onChange(c.id)}
            aria-pressed={active}
            className={`flex flex-col items-center gap-1 rounded-xl border p-2 text-xs font-medium transition ${
              active
                ? 'border-brand-500 bg-brand-50 dark:bg-brand-900/30 text-brand-700 dark:text-brand-200'
                : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/60'
            }`}
            style={active ? { boxShadow: `inset 0 0 0 2px ${c.color}` } : undefined}
          >
            <span className="text-xl" aria-hidden="true">{c.icon}</span>
            <span className="truncate w-full text-center">{c.name}</span>
          </button>
        )
      })}
    </div>
  )
}
