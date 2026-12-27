import { ArrowLeft, CheckCircle2, Clock3, Play, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Exam, ExamResult } from '../types'
import { ar } from '../utils/format'
import { Bar, Ratio } from './ui'

export function ExamCard({
  exam,
  answered,
  total,
  completionPct,
  lastResult,
}: {
  exam: Exam
  answered: number
  total: number
  completionPct: number
  lastResult?: ExamResult
}) {
  const started = answered > 0
  const done = !!lastResult
  return (
    <div className="card group relative overflow-hidden p-5 transition hover:border-accent/40">
      <div className="pointer-events-none absolute -left-10 -top-12 h-28 w-28 rounded-full bg-gradient-to-br from-accent/25 to-violet/10 blur-2xl" />
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="num grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-accent/25 to-accent2/10 text-lg font-extrabold text-accent ring-1 ring-accent/25">
            {ar(exam.number)}
          </span>
          <div>
            <h3 className="text-[15px] font-extrabold">{exam.title}</h3>
            <p className="num mt-0.5 text-[11px] font-semibold text-muted">
              {ar(total)} سؤال · صفحة {ar(exam.pageStart)}–{ar(exam.pageEnd)}
            </p>
          </div>
        </div>
        {done ? (
          <span className="chip border-good/40 bg-good/10 text-good">
            <CheckCircle2 size={12} /> مكتمل
          </span>
        ) : started ? (
          <span className="chip border-warn/40 bg-warn/10 text-warn">
            <Clock3 size={12} /> جاري
          </span>
        ) : null}
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-bold">
          <span className="text-muted">نسبة الإكمال</span>
          <span className="num text-accent">{ar(Math.round(completionPct))}٪</span>
        </div>
        <Bar value={completionPct} />
        <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-muted">
          <span className="num flex items-center gap-1">
            <Ratio a={answered} b={total} /> سؤال
          </span>
          {lastResult ? (
            <span className="num">
              آخر نتيجة: <span className="font-extrabold text-ink">{ar(lastResult.correct)}</span>
              {' / '}
              {ar(lastResult.mcqTotal)}
            </span>
          ) : (
            <span>لسه ما اتعملش</span>
          )}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-2">
        <Link to={'/exam/' + exam.id} className="btn-primary flex-1 !py-2.5 !text-[12px]">
          {done ? <RotateCcw size={14} /> : <Play size={14} />}
          {done ? 'راجع الامتحان' : started ? 'كمّل' : 'ابدأ'}
        </Link>
        <Link to={'/practice/' + exam.id} className="btn-ghost !py-2.5 !text-[12px]">
          مراجعة <ArrowLeft size={14} />
        </Link>
      </div>
    </div>
  )
}
