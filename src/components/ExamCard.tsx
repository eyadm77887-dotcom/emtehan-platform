import { ArrowLeft, CheckCircle2, Paperclip, Play, RotateCcw, Timer } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Exam, ExamResult } from '../types'
import type { ExamStatus } from '../analytics/stats'
import { ar, formatDateTime, frac, pct } from '../utils/format'
import { cn } from './ui'

const STATUS_LABEL: Record<ExamStatus, string> = {
  new: 'لسه ما اتبدأش',
  active: 'قيد الحل',
  submitted: 'تم التسليم',
}

export function ExamCard({
  exam,
  status,
  answered,
  total,
  completionPct,
  lastResult,
  bestResult,
  attempts,
}: {
  exam: Exam
  status: ExamStatus
  answered: number
  total: number
  completionPct: number
  lastResult?: ExamResult
  bestResult?: ExamResult
  attempts: number
}) {
  const done = status === 'submitted'
  const active = status === 'active'
  const minutes = Math.round(total * 1.1)
  const lastPct = lastResult ? (lastResult.correct / Math.max(1, lastResult.mcqTotal)) * 100 : 0
  const bestPct = bestResult ? (bestResult.correct / Math.max(1, bestResult.mcqTotal)) * 100 : 0

  return (
    <article
      className={cn(
        'card group relative flex flex-col p-0 transition duration-200 hover:-translate-y-0.5',
        done && 'border-good/35',
      )}
      data-exam-card={exam.id}
      data-status={status}
    >
      {/* حرف الورقة: أحمر للجاري، أخضر للمسلَّم، بيج للي ما بدأش */}
      <span
        className={cn(
          'absolute inset-y-0 right-0 w-[6px] border-l border-line',
          done ? 'bg-good/55' : active ? 'bg-cta/70' : 'bg-surface2',
        )}
      />
      <Paperclip size={16} className="absolute -top-2 left-4 rotate-[18deg] text-muted/60" />

      {done ? (
        <span className="stamp-mark stamp-mark-lg absolute left-3 top-3 -rotate-6">تم الحل</span>
      ) : null}

      <div className="flex flex-1 flex-col p-4 pr-5 sm:p-5 sm:pr-6">
        <div className="flex items-start gap-2.5">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-[2px] border-2 border-ink/65 bg-surface2">
            <span className="num text-[15px] font-bold leading-none">{ar(exam.number)}</span>
          </div>
          <div className="min-w-0">
            <div className="stamp text-[9px] leading-4 text-muted">امتحان رقم {ar(exam.number)}</div>
            <h3 className="book-title mt-0.5 text-[18px] font-bold leading-6">{exam.title}</h3>
          </div>
        </div>

        <div className="mt-2.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[10px] font-semibold text-muted">
          <span className="num">{ar(total)} سؤال محسوب</span>
          <span>·</span>
          <span className="num inline-flex items-center gap-1">
            <Timer size={10} /> ≈ {ar(minutes)} دقيقة
          </span>
          {done ? null : (
            <span
              className={cn(
                'mr-auto rounded-[2px] border px-1.5 py-0.5 text-[10px]',
                active
                  ? 'border-cta/40 bg-cta/8 text-cta'
                  : 'border-line/80 bg-surface2/70 text-muted',
              )}
            >
              {STATUS_LABEL[status]}
            </span>
          )}
        </div>

        {/* شريط تقدم رفيع للجاري */}
        {active ? (
          <div className="mt-2.5">
            <div className="h-[3px] w-full overflow-hidden rounded-full bg-line/50">
              <div className="h-full rounded-full bg-cta" style={{ width: completionPct + '%' }} />
            </div>
            <div className="mt-1 flex items-center justify-between text-[10px] font-bold text-muted">
              <span className="num">{frac(answered, total)} تمت الإجابة</span>
              <span className="num text-cta">{pct(completionPct)}</span>
            </div>
          </div>
        ) : null}

        {/* درجات: آخر درجة وأفضل درجة */}
        <div className="mt-3 grid grid-cols-3 divide-x divide-line border-y border-line py-2 text-center">
          <div>
            <div className="num text-[13px] font-extrabold">
              {lastResult ? frac(lastResult.correct, lastResult.mcqTotal) : '—'}
            </div>
            <div className="text-[9px] text-muted">آخر درجة</div>
          </div>
          <div>
            <div className="num text-[13px] font-extrabold">
              {bestResult ? frac(bestResult.correct, bestResult.mcqTotal) : '—'}
            </div>
            <div className="text-[9px] text-muted">أفضل درجة</div>
          </div>
          <div>
            <div className="num text-[13px] font-extrabold">{attempts ? ar(attempts) : '—'}</div>
            <div className="text-[9px] text-muted">محاولات</div>
          </div>
        </div>

        {done && lastResult ? (
          <p className="mt-2 flex items-center gap-1 text-[10px] font-semibold text-good">
            <CheckCircle2 size={11} /> {pct(lastPct)}
            {attempts > 1 && bestPct > lastPct ? (
              <span className="text-muted">· أفضل محاولة {pct(bestPct)}</span>
            ) : null}
            <span className="mr-auto text-muted">{formatDateTime(lastResult.submittedAt)}</span>
          </p>
        ) : null}

        <div className="mt-auto flex items-center gap-2 pt-3">
          <Link
            to={done ? '/results/' + exam.id : '/exam/' + exam.id}
            className={cn('flex-1 !py-2 !text-[12px]', done ? 'btn-ink' : 'btn-primary')}
          >
            {done ? <RotateCcw size={13} /> : <Play size={13} />}
            {done ? 'راجع النتيجة' : active ? 'كمّل الامتحان' : 'ابدأ الامتحان'}
          </Link>
          <Link
            to={'/practice/' + exam.id}
            className="btn-ghost !py-2 !text-[12px]"
            title="وضع المراجعة: سؤال بسؤال مع الإجابة"
          >
            مراجعة <ArrowLeft size={12} />
          </Link>
        </div>
      </div>
    </article>
  )
}
