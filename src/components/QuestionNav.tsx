import { Flag } from 'lucide-react'
import type { AnswerState, Question } from '../types'
import { cn } from './ui'
import { ar } from '../utils/format'

export function QuestionNav({
  questions,
  answers,
  index,
  onPick,
}: {
  questions: Question[]
  answers: Record<string, AnswerState>
  index: number
  onPick: (i: number) => void
}) {
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-semibold text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded bg-accent/70" /> تمت الإجابة
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-line/70 bg-surface2/60" /> لم تُجب
        </span>
        <span className="flex items-center gap-1.5">
          <Flag size={12} className="text-warn" /> معلَّم للمراجعة
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded ring-2 ring-accent" /> السؤال الحالي
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border border-dashed border-line/80 bg-surface2/40" /> تعبير
          اختياري
        </span>
      </div>
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 lg:grid-cols-6">
        {questions.map((q, i) => {
          const a = answers[q.id]
          const essay = q.kind === 'written'
          const answered = essay ? !!a?.text?.trim() : !!a?.choice
          return (
            <button
              key={q.id}
              data-nav-index={i}
              onClick={() => onPick(i)}
              className={cn(
                'num relative grid h-10 place-items-center rounded-xl border text-[13px] font-extrabold transition',
                answered
                  ? 'border-accent/40 bg-accent/25 text-ink'
                  : essay
                    ? 'border-dashed border-line/70 bg-surface2/30 text-muted hover:border-accent/40'
                    : 'border-line/50 bg-surface2/50 text-muted hover:border-accent/40',
                i === index && 'ring-2 ring-accent ring-offset-1 ring-offset-[rgb(var(--c-bg))]',
              )}
              title={
                'سؤال ' + q.number + ' — ' + q.branch + (essay ? ' (تعبير اختياري، مش محسوب)' : '')
              }
            >
              {ar(q.number)}
              {a?.flagged ? (
                <span className="absolute -left-1 -top-1 grid h-4 w-4 place-items-center rounded-full bg-warn text-[8px] text-[#221a00]">
                  <Flag size={9} />
                </span>
              ) : null}
            </button>
          )
        })}
      </div>
    </div>
  )
}
