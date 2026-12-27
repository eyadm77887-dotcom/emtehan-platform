import { AnimatePresence, motion } from 'framer-motion'
import { X, ChevronLeft, AlertCircle, ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SketchUnderline } from './doodles'
import { Habr } from './Habr'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import { ar as arValue, frac, pct } from '../utils/format'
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
  mark,
  actions,
}: {
  title: string
  subtitle?: string
  icon?: ReactNode
  /** رسمة يد صغيرة جنب العنوان */
  mark?: ReactNode
  actions?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        {icon ? (
          <span className="mt-0.5 grid h-10 w-10 shrink-0 place-items-center rounded-[3px] border border-line bg-surface2 text-ink">
            {icon}
          </span>
        ) : null}
        <div>
          <div className="flex items-end gap-2.5">
            <h1 className="t-page">{title}</h1>
            {mark ? <span className="doodle mb-0.5 block h-8 w-8 shrink-0 sm:h-9 sm:w-9">{mark}</span> : null}
          </div>
          <SketchUnderline className="mt-0.5 h-2 w-24 sm:w-28" />
          {subtitle ? <p className="mt-2 max-w-2xl text-[13px] leading-6 text-muted">{subtitle}</p> : null}
        </div>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </div>
  )
}

export function SectionTitle({
  title,
  hint,
  mark,
  action,
}: {
  title: string
  hint?: string
  /** رسمة يد صغيرة جنب عنوان القسم */
  mark?: ReactNode
  action?: ReactNode
}) {
  return (
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
      <div className="flex items-center gap-2.5">
        {mark ? <span className="doodle block h-7 w-7 shrink-0">{mark}</span> : null}
        <div>
          <h2 className="t-section">{title}</h2>
          {hint ? <p className="t-meta mt-0.5">{hint}</p> : null}
        </div>
      </div>
      {action ? <div className="flex items-center gap-2">{action}</div> : null}
    </div>
  )
}

/** شريط تقدم مضغوط بسطر تسمية — بديل الحلقة الكبيرة */
export function ProgressLine({
  label,
  value,
  caption,
  tone = 'cta',
  empty,
}: {
  label: string
  value: number
  caption?: ReactNode
  tone?: 'cta' | 'accent' | 'good'
  empty?: boolean
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="kicker">{label}</span>
        <span className={cn('num text-[12px] font-bold', tone === 'cta' ? 'text-cta' : 'text-ink')}>
          {empty ? 'لسه ما بدأتش' : pct(value)}
        </span>
      </div>
      <div className="mt-1.5">
        <Bar value={empty ? 0 : value} tone={tone} height="h-1.5" />
      </div>
      {caption ? <div className="t-meta mt-1.5">{caption}</div> : null}
    </div>
  )
}

export function StatTile({
  icon,
  label,
  value,
  hint,
  tone = 'accent',
  empty,
  action,
}: {
  icon: ReactNode
  label: string
  value: string
  hint?: string
  tone?: 'accent' | 'violet' | 'sky' | 'warn' | 'good'
  /** البلاطة لسه من غير بيانات: القيمة بتتكتب جملة مفيدة مش صفر أو شرطة */
  empty?: boolean
  action?: { to: string; label: string }
}) {
  const tones: Record<string, string> = {
    accent: 'text-ink',
    violet: 'text-ink',
    sky: 'text-ink',
    warn: 'text-warn',
    good: 'text-good',
  }
  return (
    <div className="card relative flex h-full flex-col p-4 sm:p-5">
      <div className="flex items-start justify-between gap-2">
        <span className="kicker leading-5">{label}</span>
        <span className={cn('grid h-8 w-8 shrink-0 place-items-center rounded-[2px] border border-line bg-surface2', tones[tone])}>
          {icon}
        </span>
      </div>
      <div
        className={cn(
          'mt-2.5',
          empty ? 'stat-empty' : 'num text-2xl font-extrabold tracking-tight sm:text-[27px]',
        )}
      >
        {value}
      </div>
      {hint ? (
        <div className="mt-1.5 text-[11.5px] font-medium leading-5 text-muted">{hint}</div>
      ) : null}
      {action ? (
        <Link to={action.to} className="tile-action mt-2.5">
          {action.label} <ArrowLeft size={12} />
        </Link>
      ) : null}
    </div>
  )
}

export function Ratio({ a, b, className }: { a: number | string; b: number | string; className?: string }) {
  return (
    <span dir="ltr" className={cn('num inline-block tabular-nums', className)}>
      {frac(typeof a === 'number' ? arValue(a) : a, typeof b === 'number' ? arValue(b) : b)}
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
  tone?: 'accent' | 'violet' | 'warn' | 'good' | 'bad' | 'sky' | 'cta'
  className?: string
  height?: string
}) {
  const tones: Record<string, string> = {
    accent: 'from-ink to-ink',
    violet: 'from-ink/70 to-ink/70',
    warn: 'from-warn to-warn',
    good: 'from-good to-good',
    bad: 'from-bad to-bad',
    sky: 'from-ink/60 to-ink/60',
    cta: 'from-cta to-cta',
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
            <stop offset="0%" stopColor="#243B64" />
            <stop offset="100%" stopColor="#B64036" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#D8CDBB" strokeOpacity="0.9" strokeWidth={stroke} fill="none" />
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
              <h3 className="t-section">{title}</h3>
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
  art,
  title,
  body,
  action,
}: {
  icon?: ReactNode
  /** رسمة اليد اللي بتظهر في الحالة الفاضية */
  art?: ReactNode
  title: string
  body: string
  action?: ReactNode
}) {
  return (
    <div className="card margin-rule grid place-items-center gap-3 px-6 py-12 text-center">
      <span className="doodle relative grid h-24 w-24 place-items-center">
        <span className="ruled absolute inset-x-[-14px] inset-y-2 opacity-60" aria-hidden="true" />
        {art ?? <span className="relative text-ink">{icon}</span>}
      </span>
      <h3 className="t-section flex items-center justify-center gap-2">
        <Habr pose="idle" className="h-7 w-7 shrink-0" />
        <span>{title}</span>
      </h3>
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
