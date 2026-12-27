import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  LayoutGrid,
  LogOut,
  Save,
  Send,
  X,
} from 'lucide-react'
import type { AnswerState, Question } from '../types'
import { getPassage } from '../data/content'
import { toggleFavorite, useAppState } from '../storage/store'
import { ar, formatDuration, frac } from '../utils/format'
import { cn, Modal } from './ui'
import { QuestionCard } from './QuestionCard'
import { QuestionNav } from './QuestionNav'
import { FontControls, PassageBody } from './PassagePanel'
import { Sticker } from './Sticker'
import { Mascot } from './Mascot'
import { isAnswered } from '../scoring/score'

interface Props {
  heading: string
  subheading?: string
  questions: Question[]
  answers: Record<string, AnswerState>
  index: number
  onIndexChange: (i: number) => void
  onAnswer: (q: Question, patch: Partial<AnswerState>) => void
  mode: 'exam' | 'practice'
  elapsedSec?: number
  /** الوقت الباقي لو المؤقت الاختياري شغّال */
  remainingSec?: number | null
  timerOn?: boolean
  onSubmit?: () => void
  onExit: () => void
  exitLabel?: string
  savedAt?: number
  submitLabel?: string
  footerNote?: string
}

export function SessionView({
  heading,
  subheading,
  questions,
  answers,
  index,
  onIndexChange,
  onAnswer,
  mode,
  elapsedSec,
  remainingSec,
  timerOn,
  onSubmit,
  onExit,
  exitLabel = 'خروج',
  savedAt,
  submitLabel,
  footerNote,
}: Props) {
  const [navOpen, setNavOpen] = useState(false)
  const [passageOpen, setPassageOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [justSaved, setJustSaved] = useState(false)
  const appState = useAppState()

  const q = questions[index]
  const passage = getPassage(q?.passageId)
  const answer = q ? answers[q.id] : undefined

  useEffect(() => {
    setJustSaved(false)
    const t = setTimeout(() => setJustSaved(true), 700)
    return () => clearTimeout(t)
  }, [savedAt])

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [index])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLInputElement) return
      if (e.key === 'ArrowLeft') onIndexChange(Math.min(questions.length - 1, index + 1))
      if (e.key === 'ArrowRight') onIndexChange(Math.max(0, index - 1))
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, questions.length, onIndexChange])

  if (!q) return null

  // التعبير اختياري: مش بيدخل في العد ولا في شريط التقدّم
  const scoredQuestions = questions.filter((qq) => qq.kind !== 'written')
  const writtenCount = questions.length - scoredQuestions.length
  const answeredCount = scoredQuestions.filter((qq) => !!answers[qq.id]?.choice).length
  const flaggedCount = questions.filter((qq) => answers[qq.id]?.flagged).length
  const pct = scoredQuestions.length ? (answeredCount / scoredQuestions.length) * 100 : 0

  const goto = (i: number) => {
    onIndexChange(Math.max(0, Math.min(questions.length - 1, i)))
    setNavOpen(false)
  }

  return (
    <div className="mx-auto w-full max-w-[1250px]">
      {/* شريط الحالة */}
      <div className="sticky top-0 z-20 -mx-4 mb-4 border-b border-line/40 bg-bg/85 px-4 py-2.5 backdrop-blur-xl sm:-mx-6 sm:px-6">
        <div className="flex items-center gap-2">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-xl border border-line/50 bg-surface2/50 px-2.5 py-2 text-[11px] font-bold text-muted transition hover:text-ink"
            title={exitLabel}
          >
            <LogOut size={14} />
            <span className="hidden sm:inline">{exitLabel}</span>
          </button>
          <div className="min-w-0 flex-1">
            <div className="truncate text-[13px] font-extrabold">{heading}</div>
            <div className="flex items-center gap-2 text-[10px] font-semibold text-muted">
              <span className="num">
                صفحة {ar(index + 1)} من {ar(questions.length)}
              </span>
              {subheading ? <span className="hidden truncate sm:inline">· {subheading}</span> : null}
            </div>
          </div>
          {timerOn && remainingSec !== null && remainingSec !== undefined ? (
            <span
              data-timer
              className={cn(
                'num flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 py-2 text-[12px] font-extrabold',
                remainingSec <= 300
                  ? 'border-cta/50 bg-cta/12 text-cta'
                  : 'border-accent/30 bg-accent/10 text-accent',
              )}
            >
              <Clock size={13} />
              {formatDuration(remainingSec)}
            </span>
          ) : elapsedSec !== undefined ? (
            <span className="num flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-accent/30 bg-accent/10 px-2.5 py-2 text-[12px] font-extrabold text-accent">
              <Clock size={13} />
              {formatDuration(elapsedSec)}
            </span>
          ) : null}
          <span className="hidden items-center gap-1 text-[10px] font-bold text-muted sm:flex">
            <Save size={12} className={justSaved ? 'text-good' : ''} />
            {justSaved ? 'محفوظ' : 'بيتحفظ…'}
          </span>
          <button data-open-nav onClick={() => setNavOpen(true)} className="btn-ghost !px-2.5 !py-2 !text-[11px]">
            <LayoutGrid size={14} />
            <span className="hidden sm:inline">لوحة الأسئلة</span>
          </button>
          {onSubmit ? (
            <button onClick={() => setConfirmOpen(true)} className="btn-primary !px-3 !py-2 !text-[11px]">
              <Send size={14} />
              <span className="hidden sm:inline">{submitLabel ?? 'تسليم'}</span>
            </button>
          ) : null}
        </div>
        <div className="mt-2 flex items-center gap-2">
          <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-line/70">
            <div
              className="h-full rounded-full bg-ink transition-all duration-500"
              style={{ width: pct + '%' }}
            />
          </div>
          <span className="num text-[10px] font-bold text-muted">
            {frac(answeredCount, scoredQuestions.length)} تمت الإجابة
          </span>
          {flaggedCount > 0 ? (
            <span className="num flex items-center gap-1 text-[10px] font-bold text-warn">
              <Flag size={11} /> {ar(flaggedCount)}
            </span>
          ) : null}
        </div>
      </div>

      <div
        className={cn(
          'items-start gap-5',
          passage ? 'lg:grid lg:grid-cols-2 xl:grid-cols-[1.08fr_1fr]' : 'mx-auto max-w-3xl',
        )}
      >
        {passage ? (
          <div className="mb-4 hidden lg:mb-0 lg:block">
            <div className="card p-4 sm:p-5 lg:sticky lg:top-[6.5rem]">
              <div className="mb-2 flex items-center justify-between gap-2">
                <h2 className="t-section flex items-center gap-1.5">
                  <BookOpen size={15} className="text-accent" /> القطعة
                </h2>
                <FontControls />
              </div>
              <PassageBody passage={passage} size={16} />
            </div>
          </div>
        ) : null}

        <div className={cn(passage ? '' : '', 'pb-24 lg:pb-4')}>
          {passage ? (
            <button
              data-open-passage
              onClick={() => setPassageOpen(true)}
              className="btn-ghost mb-3 w-full !justify-between lg:hidden"
            >
              <span className="flex items-center gap-2">
                <BookOpen size={15} className="text-accent" /> افتح القطعة
                {passage.lesson ? <span className="text-[11px] text-muted">· {passage.lesson}</span> : null}
              </span>
              <ChevronLeft size={15} />
            </button>
          ) : null}

          <QuestionCard
            question={q}
            answer={answer}
            mode={mode}
            favorite={!!q && appState.favorites.includes(q.id)}
            onToggleFavorite={() => q && toggleFavorite(q.id)}
            onFlag={() => onAnswer(q, { flagged: !answer?.flagged })}
            onSelect={(key) => onAnswer(q, { choice: key })}
            onText={(text) => onAnswer(q, { text })}
            onRetry={
              mode === 'practice' ? () => onAnswer(q, { choice: undefined }) : undefined
            }
            showModelAnswer={mode === 'practice' && !!answer?.text?.trim()}
          />

          {!passage ? (
            <div className="mt-3 flex justify-start">
              {q && !isAnswered(q, answer) ? (
                <Mascot name="mascot-girl-think" className="h-16 w-auto opacity-95 sm:h-20" />
              ) : (
                <Sticker name="paperQuestions" className="h-16 w-auto opacity-95 sm:h-20" />
              )}
            </div>
          ) : null}

          {footerNote ? <p className="mt-3 text-center text-[11px] text-muted">{footerNote}</p> : null}
        </div>
      </div>

      {/* شريط التنقل السفلي */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line/40 bg-bg/90 px-3 py-2.5 pb-[calc(0.625rem+env(safe-area-inset-bottom))] backdrop-blur-xl lg:static lg:mx-auto lg:mt-4 lg:max-w-3xl lg:rounded-2xl lg:border lg:bg-surface/50 lg:px-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => goto(index - 1)}
            disabled={index === 0}
            className="btn-ghost flex-1 !py-3 disabled:opacity-40"
          >
            <ChevronRight size={16} /> السابق
          </button>
          <button
            onClick={() => onAnswer(q, { flagged: !answer?.flagged })}
            className={cn(
              'grid h-11 w-11 shrink-0 place-items-center rounded-2xl border transition',
              answer?.flagged
                ? 'border-warn/60 bg-warn/15 text-warn'
                : 'border-line/50 bg-surface2/50 text-muted',
            )}
            title="علّم للمراجعة"
          >
            <Flag size={16} fill={answer?.flagged ? 'currentColor' : 'none'} />
          </button>
          {passage ? (
            <button
              onClick={() => setPassageOpen(true)}
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-line/50 bg-surface2/50 text-muted lg:hidden"
              title="القطعة"
            >
              <BookOpen size={16} />
            </button>
          ) : null}
          <button
            onClick={() => goto(index + 1)}
            disabled={index === questions.length - 1}
            className="btn-primary flex-1 !py-3 disabled:opacity-40"
          >
            التالي <ChevronLeft size={16} />
          </button>
        </div>
      </div>

      {/* لوحة التنقل */}
      <Modal open={navOpen} onClose={() => setNavOpen(false)} title="لوحة الأسئلة" wide>
        <QuestionNav questions={questions} answers={answers} index={index} onPick={goto} />
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line/40 pt-3 text-[11px] font-semibold text-muted">
          <span className="num">
            تمت الإجابة على {ar(answeredCount)} من {ar(scoredQuestions.length)}
            {writtenCount > 0 ? ' · ' + ar(writtenCount) + ' تعبير اختياري مش محسوب' : ''}
          </span>
          {onSubmit ? (
            <button
              onClick={() => {
                setNavOpen(false)
                setConfirmOpen(true)
              }}
              className="btn-primary !py-1.5 !text-[11px]"
            >
              <CheckCircle2 size={13} /> تسليم الامتحان
            </button>
          ) : null}
        </div>
      </Modal>

      {/* لوحة القطعة — موبايل */}
      <AnimatePresence>
        {passageOpen && passage ? (
          <motion.div
            className="fixed inset-0 z-40 flex flex-col bg-bg/95 backdrop-blur-xl lg:hidden"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 32 }}
          >
            <div className="flex items-center justify-between border-b border-line/40 px-4 py-3">
              <span className="text-sm font-extrabold">القطعة</span>
              <div className="flex items-center gap-2">
                <FontControls />
                <button
                  onClick={() => setPassageOpen(false)}
                  className="grid h-9 w-9 place-items-center rounded-xl border border-line/50 text-muted"
                  aria-label="إغلاق القطعة"
                >
                  <X size={16} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto scroll-thin px-4 py-4">
              <PassageBody passage={passage} size={16} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* تأكيد التسليم */}
      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="تأكيد التسليم"
        footer={
          <>
            <button onClick={() => setConfirmOpen(false)} className="btn-ghost">
              رجوع
            </button>
            <button
              onClick={() => {
                setConfirmOpen(false)
                onSubmit?.()
              }}
              className="btn-primary"
            >
              <Send size={15} /> تسليم نهائي
            </button>
          </>
        }
      >
        <p className="mb-3">
          هتسلّم الامتحان دلوقتي؟ بعد التسليم مش هتقدر تعدّل الإجابات، لكن هتقدر تراجع كل سؤال
          وإجابته الرسمية.
        </p>
        <div className="grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-accent/30 bg-accent/10 p-2.5">
            <div className="num text-lg font-extrabold text-accent">{ar(answeredCount)}</div>
            <div className="text-[10px] font-bold text-muted">تمت الإجابة</div>
          </div>
          <div className="rounded-2xl border border-line/50 bg-surface2/50 p-2.5">
            <div className="num text-lg font-extrabold">{ar(scoredQuestions.length - answeredCount)}</div>
            <div className="text-[10px] font-bold text-muted">متروك</div>
          </div>
          <div className="rounded-2xl border border-warn/30 bg-warn/10 p-2.5">
            <div className="num text-lg font-extrabold text-warn">{ar(flaggedCount)}</div>
            <div className="text-[10px] font-bold text-muted">معلَّم للمراجعة</div>
          </div>
        </div>
        {scoredQuestions.length - answeredCount > 0 ? (
          <>
            <p className="mt-3 text-[12px] leading-6 text-warn">
              فيه {ar(scoredQuestions.length - answeredCount)} سؤال من غير إجابة — هيتحسبوا متروكين.
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {scoredQuestions
                .filter((qq) => !answers[qq.id]?.choice)
                .slice(0, 24)
                .map((qq) => (
                  <span
                    key={qq.id}
                    className="num rounded-[2px] border border-warn/40 bg-warn/10 px-1.5 py-0.5 text-[10px] font-bold text-warn"
                  >
                    {qq.number}
                  </span>
                ))}
            </div>
          </>
        ) : null}
        {writtenCount > 0 ? (
          <p className="mt-2 text-[12px] leading-6 text-muted">
            {ar(writtenCount)} سؤال تعبير اختياري — تكتبه أو تسيبه براحتك، ومش محسوب في الدرجة.
          </p>
        ) : null}
      </Modal>
    </div>
  )
}
