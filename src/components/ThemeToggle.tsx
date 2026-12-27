import { Moon, Sun } from 'lucide-react'
import { setTheme, useAppState } from '../storage/store'

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme } = useAppState()
  const next = theme === 'dark' ? 'light' : 'dark'
  return (
    <button
      onClick={() => setTheme(next)}
      aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
      title={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
      className={
        'inline-flex items-center justify-center gap-2 rounded-2xl border border-line/60 bg-surface/60 text-muted transition hover:text-accent ' +
        (compact ? 'h-10 w-10' : 'h-10 px-3 text-xs font-semibold')
      }
    >
      {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
      {compact ? null : <span>{theme === 'dark' ? 'فاتح' : 'داكن'}</span>}
    </button>
  )
}
