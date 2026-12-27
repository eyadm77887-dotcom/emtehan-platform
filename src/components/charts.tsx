import { ar, formatDayKey, frac, pct } from '../utils/format'
import { Bar } from './ui'

export function LineChart({
  points,
  height = 140,
}: {
  points: { label: string; pct: number }[]
  height?: number
}) {
  if (points.length === 0) {
    return (
      <div className="grid h-[140px] place-items-center rounded-2xl border border-dashed border-line/50 text-xs text-muted">
        لا توجد نتائج بعد — أول امتحان تكمله هيظهر هنا
      </div>
    )
  }
  const w = 320
  const h = height
  const pad = 18
  const max = 100
  const step = points.length > 1 ? (w - pad * 2) / (points.length - 1) : 0
  const coords = points.map((p, i) => {
    const x = pad + step * i
    const y = h - pad - (p.pct / max) * (h - pad * 2)
    return { x, y, ...p }
  })
  const path = coords.map((c, i) => (i === 0 ? 'M' : 'L') + c.x + ' ' + c.y).join(' ')
  const area = path + ' L ' + (coords[coords.length - 1].x + ' ' + (h - pad)) + ' L ' + (pad + ' ' + (h - pad)) + ' Z'
  return (
    <div className="w-full">
      <svg viewBox={'0 0 ' + w + ' ' + h} className="w-full" preserveAspectRatio="none" style={{ height }}>
        <defs>
          <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgb(var(--c-ink))" stopOpacity="0.28" />
            <stop offset="100%" stopColor="rgb(var(--c-ink))" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map((g) => {
          const y = h - pad - (g / max) * (h - pad * 2)
          return <line key={g} x1={pad} x2={w - pad} y1={y} y2={y} stroke="rgb(var(--c-line))" strokeOpacity="0.9" strokeDasharray="3 5" />
        })}
        <path d={area} fill="url(#areaGrad)" />
        <path d={path} fill="none" stroke="rgb(var(--c-ink))" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
        {coords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="3.5" fill="rgb(var(--c-cta))" stroke="rgb(var(--c-surface))" strokeWidth="1.5" />
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-[10px] font-semibold text-muted">
        {points.map((p, i) => (
          <span key={i} className="truncate px-1">
            {p.label}
          </span>
        ))}
      </div>
    </div>
  )
}

export function DailyBars({ data }: { data: { key: string; answered: number; correct: number }[] }) {
  const max = Math.max(1, ...data.map((d) => d.answered))
  return (
    <div className="flex items-end justify-between gap-1.5" style={{ height: 120 }}>
      {data.map((d) => {
        const h = (d.answered / max) * 100
        return (
          <div key={d.key} className="flex h-full flex-1 flex-col items-center justify-end gap-1">
            <span className="num text-[9px] font-bold text-muted">{d.answered > 0 ? ar(d.answered) : ''}</span>
            <div className="flex w-full flex-col justify-end" style={{ height: '78%' }}>
              <div
                className="w-full rounded-t-md bg-gradient-to-t from-accent/40 to-accent"
                style={{ height: Math.max(d.answered > 0 ? 4 : 1, h * 0.78) + '%' }}
                title={formatDayKey(d.key) + ': ' + ar(d.answered)}
              />
            </div>
            <span className="text-[8px] font-semibold text-muted/80">{ar(Number(d.key.slice(-2)))}</span>
          </div>
        )
      })}
    </div>
  )
}

export function BranchBars({
  items,
  showCounts = true,
}: {
  items: { branch: string; total: number; correct: number; wrong: number; accuracy: number; blank: number }[]
  showCounts?: boolean
}) {
  return (
    <div className="space-y-3">
      {items.map((b) => (
        <div key={b.branch}>
          <div className="mb-1.5 flex items-center justify-between text-xs">
            <span className="font-bold">{b.branch}</span>
            <span className="num font-semibold text-muted">
              {b.correct + b.wrong > 0 ? (
                <>
                  {showCounts ? frac(b.correct, b.correct + b.wrong) : null}{' '}
                  <span className="text-accent">({pct(b.accuracy)})</span>
                </>
              ) : (
                <span className="text-[11px] font-semibold text-muted">لسه ما اتجاوبش</span>
              )}
            </span>
          </div>
          <Bar value={b.accuracy} tone={b.accuracy >= 70 ? 'good' : b.accuracy >= 40 ? 'accent' : 'bad'} />
        </div>
      ))}
    </div>
  )
}
