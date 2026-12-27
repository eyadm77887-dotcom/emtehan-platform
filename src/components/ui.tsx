import { AnimatePresence, motion } from 'framer-motion'
import { X, ChevronLeft, AlertCircle } from 'lucide-react'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { ar as arValue } from '../utils/format'
import clsx from 'clsx'

export function cn(...args: (string | false | null | undefined)[]) {
  return clsx(args)
}

export function Card({
  children,
  className,
  as: As = 'div',
}: {
  children: ReactNode
  className?: string
  as?: any
}) {
  return <As className={cn('card p-5 sm:p-6', className)}>{children}</As>
}

export function PageHeader({
  title,
  subtitle,
  icon,
  actions,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-3 sm:mb-6">
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-accent/12 text-accent ring-1 ring-accent/25">
            {icon}
          </span>
        ) : null}
        <div>
          <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h1>
          {subtitle ? <p className="mt-1 text-sm leading-6 text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function StatTile({
  icon,
  label,
  value,
  hint,
  tone = 'accent',
}: {
  icon: ReactNode
  label: string
  value: string
  hint?: string
  tone?: 'accent' | 'violet' | 'sky' | 'warn' | 'good'
}) {
  const tones: Record<string, string> = {
    accent: 'from-accent/22 to-accent2/8 text-accent',
    violet: 'from-violet/22 to-violet/5 text-violet',
    sky: 'from-accent2/22 to-accent/5 text-accent2',
    warn: 'from-warn/22 to-warn/5 text-warn',
    good: 'from-good/22 to-good/5 text-good',
  }
  return (
    <div className="card relative overflow-hidden p-4 sm:p-5">
      <div
        className={cn(
          'pointer-events-none absolute -left-8 -top-10 h-24 w-24 rounded-full bg-gradient-to-br blur-2xl',
          tones[tone],
        )}
      />
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-muted">{label}</span>
        <span className={cn('grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br', tones[tone])}>
          {icon}
        </span>
      </div>
      <div className="num mt-3 text-2xl font-extrabold tracking-tight sm:text-[26px]">{value}</div>
      {hint ? <div className="mt-1 text-[11px] font-medium text-muted">{hint}</div> : null}
    </div>
  )
}

export function Ratio({ a, b, className }: { a: number | string; b: number | string; className?: string }) {
  return (
    <span dir="ltr" className={cn('num inline-block tabular-nums', className)}>
      {typeof a === 'number' ? arValue(a) : a} / {typeof b === 'number' ? arValue(b) : b}
    </span>
  )
}

export function Bar({
  value,
  tone = 'accent',
  className,
  height = 'h-2',
}: {
  value: number
  tone?: 'accent' | 'violet' | 'warn' | 'good' | 'bad' | 'sky'
  className?: string
  height?: string
}) {
  const tones: Record<string, string> = {
    accent: 'from-accent to-accent2',
    violet: 'from-violet to-accent2',
    warn: 'from-warn to-warn/60',
    good: 'from-good to-accent',
    bad: 'from-bad to-bad/60',
    sky: 'from-accent2 to-violet',
  }
  return (
    <div className={cn('w-full overflow-hidden rounded-full bg-line/35', height, className)}>
      <div
        className={cn('h-full rounded-full bg-gradient-to-l transition-all duration-500', tones[tone])}
        style={{ width: Math.max(0, Math.min(100, value)) + '%' }}
      />
    </div>
  )
}

export function Ring({
  value,
  size = 96,
  stroke = 9,
  label,
  sub,
}: {
  value: number
  size?: number
  stroke?: number
  label?: string
  sub?: string
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const pct = Math.max(0, Math.min(100, value))
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#2dd4bf" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#2c3f5e" strokeOpacity="0.45" strokeWidth={stroke} fill="none" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke="url(#ringGrad)"
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (pct / 100) * c}
          className="transition-all duration-700"
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="num text-[15px] font-extrabold leading-none">{label}</div>
          {sub ? <div className="mt-0.5 text-[10px] font-semibold text-muted">{sub}</div> : null}
        </div>
      </div>
    </div>
  )
}

export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean
  onClose: () => void
  title: string
  children: ReactNode
  footer?: ReactNode
  wide?: boolean
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#02060f]/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className={cn(
              'card-solid w-full max-w-lg rounded-t-4xl p-5 sm:rounded-3xl sm:p-6',
              wide && 'sm:max-w-2xl',
            )}
            initial={{ y: 40, opacity: 0, scale: 0.98 }}
            animate={{ y: 0, opacity: 1, scale: 1 }}
            exit={{ y: 30, opacity: 0, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-3">
              <h3 className="text-base font-extrabold">{title}</h3>
              <button
                onClick={onClose}
                className="grid h-9 w-9 place-items-center rounded-xl border border-line/50 text-muted transition hover:text-ink"
                aria-label="إغلاق"
              >
                <X size={16} />
              </button>
            </div>
            <div className="text-sm leading-7 text-ink/90">{children}</div>
            {footer ? <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div> : null}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  )
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: ReactNode
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="card grid place-items-center gap-3 px-6 py-14 text-center">
      <span className="grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent ring-1 ring-accent/20">
        {icon}
      </span>
      <h3 className="text-base font-extrabold">{title}</h3>
      <p className="max-w-sm text-sm leading-6 text-muted">{body}</p>
      {action}
    </div>
  )
}

export function Notice({
  children,
  tone = 'info',
  icon,
}: {
  children: ReactNode
  tone?: 'info' | 'warn' | 'good' | 'bad'
  icon?: ReactNode
}) {
  const tones: Record<string, string> = {
    info: 'border-accent/30 bg-accent/10 text-accent',
    warn: 'border-warn/35 bg-warn/10 text-warn',
    good: 'border-good/35 bg-good/10 text-good',
    bad: 'border-bad/35 bg-bad/10 text-bad',
  }
  return (
    <div className={cn('flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 text-xs leading-6', tones[tone])}>
      <span className="mt-0.5 shrink-0">{icon ?? <AlertCircle size={15} />}</span>
      <div className="text-ink/85">{children}</div>
    </div>
  )
}

export function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <a
      href={'#' + to}
      className="inline-flex items-center gap-1 text-xs font-semibold text-muted transition hover:text-accent"
    >
      <ChevronLeft size={14} className="rotate-180" />
      {label}
    </a>
  )
}
