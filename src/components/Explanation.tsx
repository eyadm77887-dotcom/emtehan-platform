import { AlertTriangle, Bookmark, BookmarkCheck, BookOpen, CheckCircle2, HelpCircle, Lightbulb, Sparkles } from 'lucide-react'
import type { AnswerState, Question } from '../types'
import { explanationFor, noteFor } from '../data/explanations'
import { toggleFavorite, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { cn } from './ui'
import { Mascot } from './Mascot'

/**
 * لوحة شرح السؤال: إجابتك، الإجابة الرسمية، وليه هي صح — من غير أي شرح متألّف.
 * لو الكتاب ما شرحش، بتقول كده صريح وتوري الدرس المرتبط بالسؤال.
 */
export function ExplanationPanel({
  question: q,
  answer,
  className,
}: {
  question: Question
  answer?: AnswerState
  className?: string
}) {
  const state = useAppState()
  const entry = explanationFor(q.id)
  const note = noteFor(q.id)
  const favorite = state.favorites.includes(q.id)
  const picked = answer?.choice
  const correctText = q.options.find((o) => o.key === q.answerKey)?.text
  const pickedText = q.options.find((o) => o.key === picked)?.text

  return (
    <div className={cn('rounded-[3px] border border-line bg-surface2/30', className)} data-explanation={q.id}>
      <div className="flex items-center gap-2 border-b border-line/70 px-3 py-2">
        <Sparkles size={13} className="text-accent" />
        <span className="text-[11.5px] font-extrabold">شرح الإجابة</span>
        {entry?.source ? (
          <span className="stamp mr-auto text-[9px] text-muted">{entry.source}</span>
        ) : (
          <span className="mr-auto" />
        )}
        <Mascot
          name={picked === q.answerKey ? 'mascot-boy-check' : 'mascot-boy-think'}
          className="h-8 w-auto opacity-90"
        />
      </div>

      <div className="grid gap-1.5 p-3 sm:grid-cols-2">
        <div className="rounded-[2px] border border-line/60 bg-surface/70 px-2.5 py-1.5">
          <div className="text-[10px] font-bold text-muted">إجابتك</div>
          {picked ? (
            <div className="content-text mt-0.5 text-[12.5px] leading-6">
              <span className="num font-bold">{picked}</span> — {pickedText}
            </div>
          ) : (
            <div className="mt-0.5 text-[12px] text-muted">متروكة</div>
          )}
        </div>
        <div className="rounded-[2px] border border-good/35 bg-good/8 px-2.5 py-1.5">
          <div className="flex items-center gap-1 text-[10px] font-bold text-good">
            <CheckCircle2 size={10} /> الإجابة الرسمية
          </div>
          <div className="content-text mt-0.5 text-[12.5px] leading-6">
            <span className="num font-bold">{q.answerKey}</span> — {correctText}
          </div>
        </div>
      </div>

      <div className="space-y-2 px-3 pb-3">
        {/* ليه صح */}
        <div className="flex items-start gap-2">
          <Lightbulb size={13} className="mt-1 shrink-0 text-warn" />
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-ink/80">ليه الإجابة دي صح؟</div>
            {entry?.why ? (
              <p className="content-text mt-0.5 text-[12.5px] leading-7 text-ink/85">{entry.why}</p>
            ) : (
              <p className="mt-0.5 text-[11.5px] leading-6 text-muted">
                مفيش شرح مطبوع للسؤال ده في الكتاب — الإجابة فوق منقولة من مفتاح آخر الكتاب.
              </p>
            )}
          </div>
        </div>

        {/* ليه الاختيارات التانية غلط — بس لو فيه شرح موثوق */}
        {entry?.whyWrong && Object.keys(entry.whyWrong).length > 0 ? (
          <div className="flex items-start gap-2">
            <HelpCircle size={13} className="mt-1 shrink-0 text-ink/60" />
            <div className="min-w-0">
              <div className="text-[10.5px] font-bold text-ink/80">وليه الباقي غلط؟</div>
              <ul className="mt-0.5 space-y-0.5">
                {Object.entries(entry.whyWrong).map(([key, text]) => (
                  <li key={key} className="text-[11.5px] leading-6 text-ink/80">
                    <span className="num font-bold">{key}</span> — {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        {/* القاعدة / الدرس المرتبط */}
        <div className="flex items-start gap-2">
          <BookOpen size={13} className="mt-1 shrink-0 text-accent" />
          <div className="min-w-0">
            <div className="text-[10.5px] font-bold text-ink/80">القاعدة والدرس في الكتاب</div>
            <p className="mt-0.5 text-[11.5px] leading-6 text-ink/80">
              {entry?.rule ?? (
                <>
                  {q.branch}
                  {q.lesson ? ' — ' + q.lesson : ''} · صفحة {ar(q.page)}
                </>
              )}
            </p>
          </div>
        </div>

        {/* مثال إضافي — بس لو موجود في المصدر */}
        {entry?.example ? (
          <div className="rounded-[2px] border border-line/60 bg-surface/60 px-2.5 py-1.5">
            <div className="text-[10.5px] font-bold text-ink/80">مثال إضافي</div>
            <p className="content-text mt-0.5 text-[12px] leading-7">{entry.example}</p>
          </div>
        ) : null}

        {note ? (
          <p className="flex items-start gap-1.5 rounded-[2px] border border-warn/30 bg-warn/8 px-2.5 py-1.5 text-[11px] leading-6 text-ink/80">
            <AlertTriangle size={12} className="mt-1 shrink-0 text-warn" />
            <span>
              <span className="font-bold text-warn">ملاحظة على النقل: </span>
              {note}
            </span>
          </p>
        ) : null}

        <div className="flex items-center justify-between gap-2 pt-1">
          <button
            onClick={() => toggleFavorite(q.id)}
            className={cn('chip !py-1.5', favorite && 'chip-active')}
            aria-pressed={favorite}
          >
            {favorite ? <BookmarkCheck size={12} /> : <Bookmark size={12} />}
            {favorite ? 'محفوظ للمراجعة' : 'احفظ السؤال للمراجعة'}
          </button>
        </div>
      </div>
    </div>
  )
}
