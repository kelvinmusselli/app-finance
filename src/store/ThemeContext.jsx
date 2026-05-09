import { createContext, useContext, useEffect, useState, useCallback } from 'react'

const THEME_KEY = 'meudin:theme'
const ThemeContext = createContext(null)

function getInitialTheme() {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark' || stored === 'system') return stored
  } catch (_) { /* ignore */ }
  return 'system'
}

function resolveTheme(t) {
  if (t === 'light' || t === 'dark') return t
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark'
  }
  return 'light'
}

function applyHtmlClass(resolved) {
  const html = document.documentElement
  if (resolved === 'dark') html.classList.add('dark')
  else html.classList.remove('dark')
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme)
  const [resolved, setResolved] = useState(() => resolveTheme(getInitialTheme()))

  useEffect(() => {
    const r = resolveTheme(theme)
    setResolved(r)
    applyHtmlClass(r)
    try { localStorage.setItem(THEME_KEY, theme) } catch (_) {}
  }, [theme])

  useEffect(() => {
    if (theme !== 'system' || typeof window === 'undefined') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const handler = () => {
      const r = resolveTheme('system')
      setResolved(r)
      applyHtmlClass(r)
    }
    mq.addEventListener?.('change', handler)
    return () => mq.removeEventListener?.('change', handler)
  }, [theme])

  const toggle = useCallback(() => {
    setTheme((t) => (resolveTheme(t) === 'dark' ? 'light' : 'dark'))
  }, [])

  return (
    <ThemeContext.Provider value={{ theme, resolved, setTheme, toggle }}>
      {children}
    </ThemeContext.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(ThemeContext)
  if (!ctx) throw new Error('useTheme deve ser usado dentro de ThemeProvider')
  return ctx
}
