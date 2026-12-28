import { AlertTriangle, Bookmark, Check, CheckCircle2, Flag, Minus, Plus, RotateCcw, Sparkles, X, XCircle } from 'lucide-react'
import type { AnswerState, Question } from '../types'
import { evaluate } from '../scoring/score'
import { cn } from './ui'
import { setQScale, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { RichText } from './RichText'

interface Props {
  question: Question
  answer?: AnswerState
  mode: 'exam' | 'practice' | 'readonly'
  onSelect: (key: string) => void
  onText: (text: string) => void
  onFlag: () => void
  favorite: boolean
  onToggleFavorite: () => void
  onRetry?: () => void
  showModelAnswer?: boolean
  /** مقياس خط السؤال (١ = عادي) */
  scale?: number
}

export function QuestionCard({
  question: q,
  answer,
  mode,
  onSelect,
  onText,
  onFlag,
  favorite,
  onToggleFavorite,
  onRetry,
  showModelAnswer,
  scale,
}: Props) {
  const appState = useAppState()
  const k = scale ?? appState.qScale
  const status = evaluate(q, answer)
  const revealed = mode === 'practice' && (status === 'correct' || status === 'wrong')
  const locked = revealed

  return (
    <div className="card p-4 sm:p-6" data-question-id={q.id} data-question-kind={q.kind}>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="num rounded-full border border-ink/40 px-2.5 py-1 text-[11px] font-bold text-ink">
          سؤال {q.number}
        </span>
        <span className="chip">{q.branch}</span>
        {q.lesson ? <span className="chip">{q.lesson}</span> : null}
        {q.kind === 'mcq' ? (
          <span className="chip">اختيار من متعدد</span>
        ) : (
          <span className="chip border-accent/45 bg-accent/10 text-accent">
            اختياري · مش محسوب
          </span>
        )}
        {q.needsReview ? (
          <a
            href="#/notes"
            className="chip border-warn/40 bg-warn/10 text-warn"
            title="على هذا السؤال ملاحظة مراجعة في الكتاب"
          >
            <AlertTriangle size={12} /> ملاحظة على الكتاب
          </a>
        ) : null}
        <div className="mr-auto flex items-center gap-1.5">
          <span className="flex items-center gap-0.5 rounded-xl border border-line/50 bg-surface2/40 p-0.5">
            <button
              onClick={() => setQScale(k - 0.1)}
              className="grid h-8 w-7 place-items-center rounded-lg text-muted transition hover:bg-surface/70 hover:text-ink"
              aria-label="تصغير خط السؤال"
            >
              <Minus size={12} />
            </button>
            <button
              onClick={() => setQScale(k + 0.1)}
              className="grid h-8 w-7 place-items-center rounded-lg text-muted transition hover:bg-surface/70 hover:text-ink"
              aria-label="تكبير خط السؤال"
            >
              <Plus size={12} />
            </button>
          </span>
          <button
            onClick={onToggleFavorite}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-xl border transition',
              favorite
                ? 'border-violet/50 bg-violet/15 text-violet'
                : 'border-line/50 bg-surface2/40 text-muted hover:text-violet',
            )}
            aria-label="حفظ السؤال"
            title="حفظ السؤال"
          >
            <Bookmark size={15} fill={favorite ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={onFlag}
            className={cn(
              'grid h-9 w-9 place-items-center rounded-xl border transition',
              answer?.flagged
                ? 'border-warn/60 bg-warn/15 text-warn'
                : 'border-line/50 bg-surface2/40 text-muted hover:text-warn',
            )}
            aria-label="علّم للمراجعة"
            title="علّم للمراجعة"
          >
            <Flag size={15} fill={answer?.flagged ? 'currentColor' : 'none'} />
          </button>
        </div>
      </div>

      <p
        className="content-text mb-4 font-bold leading-9 sm:leading-10"
        style={{ fontSize: 'calc(' + k + ' * 1.02rem)' }}
      >
        <RichText text={q.text} />
      </p>

      {q.kind === 'mcq' ? (
        <div className="grid gap-2.5">
          {q.options.map((opt) => {
            const isSelected = answer?.choice === opt.key
            const isCorrect = opt.key === q.answerKey
            const state = revealed
              ? isCorrect
                ? 'correct'
                : isSelected
                  ? 'wrong'
                  : 'dim'
              : isSelected
                ? 'selected'
                : 'idle'
            return (
              <button
                key={opt.key}
                data-option={opt.key}
                onClick={() => {
                  if (!locked) onSelect(opt.key)
                }}
                disabled={locked}
                className={cn(
                  'group flex items-start gap-3 rounded-[3px] border p-3 text-right text-sm leading-7 transition',
                  state === 'idle' && 'border-line bg-surface hover:border-ink/40',
                  state === 'selected' && 'border-ink bg-ink/6 ring-1 ring-ink/25',
                  state === 'correct' && 'border-good bg-good/8',
                  state === 'wrong' && 'border-bad bg-bad/8',
                  state === 'dim' && 'border-line/60 bg-surface2/50 opacity-65',
                )}
              >
                <span
                  className={cn(
                    'num mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full border text-[12px] font-bold',
                    state === 'idle' && 'border-line text-muted',
                    state === 'selected' && 'border-ink bg-ink text-[rgb(var(--c-surface))]',
                    state === 'correct' && 'border-good bg-good/15 text-good',
                    state === 'wrong' && 'border-bad bg-bad/15 text-bad',
                    state === 'dim' && 'border-line/60 text-muted',
                  )}
                >
                  {opt.key}
                </span>
                <span className="content-text flex-1 leading-8" style={{ fontSize: 'calc(' + k + ' * 0.94rem)' }}>
                  {opt.text}
                </span>
                {state === 'correct' ? <Check size={16} className="mt-1 shrink-0 text-good" /> : null}
                {state === 'wrong' ? <X size={16} className="mt-1 shrink-0 text-bad" /> : null}
              </button>
            )
          })}
        </div>
      ) : (
        <div>
          <textarea
            data-essay
            value={answer?.text ?? ''}
            onChange={(e) => onText(e.target.value)}
            placeholder="اكتب إجابتك هنا… (بتتحفظ لوحدها)"
            rows={5}
            className="field min-h-[8rem] resize-y text-[15px] leading-8"
            dir="rtl"
          />
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted">
            <span className="min-w-0">تعبير اختياري — مفيش تصحيح آلي</span>
            <span className="num shrink-0 whitespace-nowrap">
              {ar((answer?.text ?? '').trim().length)} حرف
            </span>
          </div>
        </div>
      )}

      {revealed ? (
        <div
          className={cn(
            'mt-4 rounded-[3px] border p-3.5',
            status === 'correct' ? 'border-good/50 bg-good/6' : 'border-bad/50 bg-bad/6',
          )}
        >
          <div
            className={cn(
              'flex items-center gap-2 text-sm font-extrabold',
              status === 'correct' ? 'text-good' : 'text-bad',
            )}
          >
            {status === 'correct' ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
            {status === 'correct' ? 'إجابة صحيحة' : 'إجابة خاطئة'}
            {status === 'wrong' ? (
              <span className="text-xs font-bold text-ink/80">
                — الصحيحة: <span className="num">{q.answerKey}</span>
              </span>
            ) : null}
          </div>
          {q.explanation ? (
            <p className="content-text mt-2 text-[13px] leading-7 text-ink/85">{q.explanation}</p>
          ) : null}
          {onRetry ? (
            <button onClick={onRetry} className="btn-ghost mt-3 !py-1.5 !text-[12px]">
              <RotateCcw size={14} /> إعادة السؤال
            </button>
          ) : null}
        </div>
      ) : null}

      {q.kind === 'written' && showModelAnswer ? (
        <div className="mt-4 rounded-2xl border border-accent/35 bg-accent/8 p-3.5">
          <div className="mb-1.5 flex items-center gap-2 text-xs font-extrabold text-accent">
            <Sparkles size={14} /> الإجابة النموذجية
          </div>
          {q.hasModelAnswer ? (
            <p className="content-text text-[14px] leading-8 text-ink/90">{q.answerKey}</p>
          ) : (
            <p className="text-[13px] leading-7 text-muted">
              الكتاب مبيذكرش إجابة نموذجية للسؤال ده — تعبير بيتقيّم يدويًا، ومش محسوب في الدرجة.
            </p>
          )}
        </div>
      ) : null}
    </div>
  )
}
