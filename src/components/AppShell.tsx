import { useEffect } from 'react'
import { NavLink, Link, useLocation } from 'react-router-dom'
import { Flame, Target, UserRound } from 'lucide-react'
import { primaryNav, sidebarGroups } from '../nav'
import { setGoal, useAppState } from '../storage/store'
import { overview } from '../analytics/stats'
import { ar, frac } from '../utils/format'
import { ThemeToggle } from './ThemeToggle'
import { ContactLink } from './ContactLink'
import { Wordmark } from './Logo'
import { cn } from './ui'

export function AppShell({ children }: { children: React.ReactNode }) {
  const state = useAppState()
  const loc = useLocation()
  const immersive = /^\/(exam|drill|practice)\//.test(loc.pathname)

  useEffect(() => {
    const root = document.documentElement
    root.classList.toggle('dark', state.theme === 'dark')
    root.classList.toggle('light', state.theme === 'light')
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', state.theme === 'dark' ? '#060b19' : '#f2f7fc')
  }, [state.theme])

  const ov = overview(state)

  return (
    <div className="min-h-screen">
      {/* الشريط الجانبي — سطح المكتب */}
      <aside className="fixed inset-y-0 right-0 z-30 hidden w-[17rem] flex-col border-l border-line bg-surface lg:flex">
        <div className="px-5 pb-4 pt-6">
          <a href="#/" className="block">
            <Wordmark />
          </a>
        </div>
        <nav className="scroll-thin flex-1 space-y-6 overflow-y-auto px-3 pb-4">
          {sidebarGroups.map((group) => (
            <div key={group.title}>
              <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-muted/70">
                {group.title}
              </div>
              <div className="space-y-1">
                {group.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-2.5 rounded-2xl px-3 py-2.5 text-sm font-semibold transition',
                        isActive
                          ? 'bg-accent/12 text-accent ring-1 ring-accent/25'
                          : 'text-muted hover:bg-surface2/60 hover:text-ink',
                      )
                    }
                  >
                    <span className="shrink-0">{item.icon}</span>
                    <span className="truncate">{item.label}</span>
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>
        <div className="border-t border-line/40 p-3">
          <div className="mb-2 flex items-center justify-between gap-2 rounded-2xl border border-line/50 bg-surface2/40 p-2">
            <span className="px-1 text-[11px] font-bold text-muted">وضع العرض</span>
            <div className="flex items-center gap-1.5">
              <ContactLink variant="icon" />
              <ThemeToggle />
            </div>
          </div>
          <div className="rounded-2xl border border-line/50 bg-surface2/50 p-3">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
              <span className="flex items-center gap-1.5 text-muted">
                <Target size={13} /> الهدف اليومي
              </span>
              <span className="num text-accent">
                {ov.goalPct >= 100 ? ar(ov.todayAnswered) : frac(ov.todayAnswered, ov.goal)}
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-line/40">
              <div
                className="h-full rounded-full bg-gradient-to-l from-accent to-accent2 transition-all"
                style={{ width: ov.goalPct + '%' }}
              />
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="flex items-center gap-1 text-[11px] font-bold text-warn">
                <Flame size={13} /> {ar(ov.streak)} يوم متتالي
              </span>
              <button
                onClick={() => setGoal(ov.goal >= 60 ? 20 : ov.goal + 10)}
                className="text-[10px] font-semibold text-muted transition hover:text-accent"
              >
                تعديل
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* الشريط العلوي — الموبايل */}
      {!immersive ? (
        <header className="fixed inset-x-0 top-0 z-30 border-b border-line bg-surface lg:hidden">
          <div className="flex h-14 items-center justify-between px-4">
            <a href="#/">
              <Wordmark compact />
            </a>
            <div className="flex items-center gap-1.5">
              <ContactLink variant="icon" />
              <Link
                to="/profile"
                aria-label="ملفي الشخصي"
                title="ملفي الشخصي"
                className="grid h-9 w-9 place-items-center rounded-full border border-ink/25 bg-ink text-[13px] font-bold leading-none text-surface"
              >
                {state.profileName?.trim() ? (
                  <span className="book-title">{[...state.profileName.trim()][0]}</span>
                ) : (
                  <UserRound size={15} />
                )}
              </Link>
              <ThemeToggle compact />
            </div>
          </div>
        </header>
      ) : null}

      <main
        className={cn(
          'lg:pr-[17rem]',
          immersive ? 'pb-24 pt-3' : 'pb-28 pt-[4.5rem] lg:pb-10 lg:pt-8',
        )}
      >
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6">{children}</div>
      </main>

      {/* التنقل السفلي — الموبايل */}
      {!immersive ? (
        <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
          <div className="grid grid-cols-5">
            {primaryNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex flex-col items-center gap-1 py-2.5 text-[10px] font-bold transition',
                    isActive ? 'text-accent' : 'text-muted',
                  )
                }
              >
                <span
                  className={cn(
                    'grid h-8 w-12 place-items-center rounded-xl transition',
                    'hover:bg-surface2/60',
                  )}
                >
                  {item.icon}
                </span>
                {item.label}
              </NavLink>
            ))}
          </div>
        </nav>
      ) : null}
    </div>
  )
}
