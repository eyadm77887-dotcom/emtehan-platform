import { Moon, Sun } from 'lucide-react'
import { setTheme, useAppState } from '../storage/store'
import { cn } from './ui'

/**
 * مفتاح الوضع الفاتح/الغامق — ظاهر بنص عربي واضح (فاتح / غامق)
 * بدل أيقونة قمر صغيرة كانت مش مفهومة.
 */
export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme } = useAppState()
  return (
    <div
      role="group"
      aria-label="وضع العرض"
      className="inline-flex shrink-0 items-center gap-0.5 rounded-2xl border border-line/70 bg-surface2/40 p-0.5"
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-pressed={theme === 'light'}
        aria-label="الوضع الفاتح"
        title="الوضع الفاتح"
        className={cn(
          'inline-flex items-center gap-1 rounded-xl font-bold transition',
          compact ? 'px-1.5 py-1.5 text-[10px]' : 'px-2.5 py-1.5 text-[11px]',
          theme === 'light'
            ? 'bg-surface text-accent ring-1 ring-line'
            : 'text-muted hover:text-ink',
        )}
      >
        <Sun size={compact ? 13 : 14} />
        فاتح
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-pressed={theme === 'dark'}
        aria-label="الوضع الغامق"
        title="الوضع الغامق"
        className={cn(
          'inline-flex items-center gap-1 rounded-xl font-bold transition',
          compact ? 'px-1.5 py-1.5 text-[10px]' : 'px-2.5 py-1.5 text-[11px]',
          theme === 'dark'
            ? 'bg-surface text-accent ring-1 ring-line'
            : 'text-muted hover:text-ink',
        )}
      >
        <Moon size={compact ? 13 : 14} />
        غامق
      </button>
    </div>
  )
}
