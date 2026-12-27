import { ArrowLeft, CheckCircle2, Paperclip, Play, RotateCcw } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Exam, ExamResult } from '../types'
import { ar, frac, pct } from '../utils/format'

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
  const minutes = Math.round(total * 1.1)

  return (
    <article className="card group relative p-0 transition duration-300 hover:-translate-y-1">
      <span className="absolute inset-y-0 right-0 w-[7px] border-l border-line bg-surface2" />
      <Paperclip
        size={17}
        className="absolute -top-2 left-4 rotate-[18deg] text-muted/70 transition group-hover:-translate-y-0.5"
      />

      <div className="p-5 pr-6">
        <div className="flex items-start justify-between gap-3">
          <div className="shrink-0 text-center">
            <div className="stamp text-[9px] tracking-wide text-muted">امتحان رقم</div>
            <div className="num mx-auto mt-1 grid h-9 w-9 place-items-center rounded-[2px] border border-ink/30 bg-surface2 text-[18px] font-bold leading-none text-ink">
              {ar(exam.number)}
            </div>
          </div>
          <div className="min-w-0 text-left">
            <div className="stamp text-[9px] leading-4 text-muted">
              اللغة العربية · الصف الأول الثانوي
            </div>
            <h3 className="book-title mt-1 text-[19px] font-bold leading-7">{exam.title}</h3>
            <div className="text-[10px] text-muted">الفصل الدراسي الأول · ٢٠٢٧</div>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-3 divide-x divide-line border-y border-line py-2 text-center">
          <div>
            <div className="num text-[14px] font-bold">{ar(total)}</div>
            <div className="text-[9px] text-muted">سؤال محسوب</div>
          </div>
          <div>
            <div className="num text-[14px] font-bold">≈ {ar(minutes)}</div>
            <div className="text-[9px] text-muted">دقيقة مقترحة</div>
          </div>
          <div>
            <div className="num text-[14px] font-bold">
              {frac(answered, total)}
            </div>
            <div className="text-[9px] text-muted">تمت الإجابة</div>
          </div>
        </div>

        <div className="mt-2.5 flex items-center justify-between text-[10px] font-semibold text-muted">
          <span className="num">
            {done && lastResult
              ? 'آخر نتيجة: ' + ar(lastResult.correct) + ' من ' + ar(lastResult.mcqTotal)
              : started
                ? 'جاري — ' + pct(completionPct)
                : 'لسه ما اتبدأش'}
          </span>
          {done ? (
            <span className="stamp flex items-center gap-1 text-[9px] text-good">
              <CheckCircle2 size={11} /> مصحّح
            </span>
          ) : null}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <Link to={'/exam/' + exam.id} className="btn-ink flex-1 !py-2 !text-[12px]">
            {done ? <RotateCcw size={13} /> : <Play size={13} />}
            {done ? 'راجع الامتحان' : started ? 'كمّل' : 'ابدأ الامتحان'}
          </Link>
          <Link to={'/practice/' + exam.id} className="btn-ghost !py-2 !text-[12px]">
            مراجعة <ArrowLeft size={13} />
          </Link>
        </div>
      </div>
    </article>
  )
}
