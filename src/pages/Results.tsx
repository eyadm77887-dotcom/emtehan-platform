import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock3,
  FileText,
  Printer,
  RotateCcw,
  Target,
  TrendingDown,
  TrendingUp,
  XCircle,
} from 'lucide-react'
import { getExam, getPassage, questionsOfExam } from '../data/content'
import { latestResult, previousResults } from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar, formatDateTime, formatDuration, frac, pct } from '../utils/format'
import { Card, EmptyState, PageHeader, Ring, cn } from '../components/ui'
import { BranchBars, LineChart } from '../components/charts'
import { PassageBody } from '../components/PassagePanel'
import type { ExamResult, Question } from '../types'
import { DoodleCheck } from '../components/doodles'
import { MascotResult } from '../components/Mascot'
import { ExplanationPanel } from '../components/Explanation'
import { Sticker } from '../components/Sticker'
import { RichText } from '../components/RichText'

type Filter = 'all' | 'wrong' | 'correct' | 'blank' | 'written'

function statusOf(result: ExamResult, q: Question) {
  return result.perQuestion[q.id]?.status ?? (q.kind === 'written' ? 'written' : 'blank')
}

export default function Results() {
  const { examId } = useParams()
  const exam = getExam(examId)
  const state = useAppState()
  const result = exam ? latestResult(state, exam.id) : undefined
  const [filter, setFilter] = useState<Filter>('all')
  const [openPassages, setOpenPassages] = useState<Record<string, boolean>>({})

  const questions = useMemo(() => (exam ? questionsOfExam(exam.id) : []), [exam])

  if (!exam) {
    return (
      <EmptyState
          art={<DoodleCheck />}
        icon={<ArrowRight size={22} />}
        title="الامتحان مش موجود"
        body="اختار امتحان من القائمة."
        action={
          <Link to="/exams" className="btn-primary">
            كل الامتحانات
          </Link>
        }
      />
    )
  }

  if (!result) {
    return (
      <div>
        <PageHeader
        mark={<DoodleCheck />} icon={<Target size={20} />} title={'نتيجة ' + exam.title} />
        <EmptyState
          art={<DoodleCheck />}
          icon={<Clock3 size={22} />}
          title="لسه ما سلّمتش الامتحان ده"
          body="النتيجة بتظهر بعد التسليم. تقدر تكمّل الامتحان أو تراجع أسئلته الأول."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to={'/exam/' + exam.id} className="btn-primary">
                كمّل الامتحان
              </Link>
              <Link to={'/practice/' + exam.id} className="btn-ghost">
                وضع المراجعة
              </Link>
            </div>
          }
        />
      </div>
    )
  }

  const branches = Object.entries(result.branches).map(([branch, b]) => ({
    branch,
    ...b,
    accuracy: b.correct + b.wrong > 0 ? (b.correct / (b.correct + b.wrong)) * 100 : 0,
  }))
  const scored = branches.filter((b) => b.correct + b.wrong > 0)
  const strongest = [...scored].sort((a, b) => b.accuracy - a.accuracy)[0]
  const weakest = [...scored].sort((a, b) => a.accuracy - b.accuracy)[0]
  const prev = previousResults(state, exam.id, result.id)
  const prevLatest = prev[0]
  const delta = prevLatest
    ? (result.correct / Math.max(1, result.mcqTotal) - prevLatest.correct / Math.max(1, prevLatest.mcqTotal)) * 100
    : null

  const attempts = [...prev, result].sort((a, b) => a.submittedAt - b.submittedAt)
  const attemptPoints = attempts.map((h, i) => ({
    label: 'م' + ar(i + 1),
    pct: (h.correct / Math.max(1, h.mcqTotal)) * 100,
  }))
  const dist = { correct: result.correct, wrong: result.wrong, blank: result.blank }
  const distTotal = Math.max(1, dist.correct + dist.wrong + dist.blank)

  const counts = {
    all: questions.length,
    correct: result.correct,
    wrong: result.wrong,
    blank: result.blank,
    written: result.writtenTotal,
  }

  const filtered = questions.filter((q) => (filter === 'all' ? true : statusOf(result, q) === filter))

  return (
    <div className="space-y-6">
      <div className="mb-3 hidden print:block">
        <div className="flex items-baseline justify-between border-b-2 border-ink pb-2">
          <h1 className="book-title text-lg font-bold">تقرير نتيجة — {exam.title}</h1>
          <span className="num text-[11px]">{formatDateTime(result.submittedAt)}</span>
        </div>
        <p className="num mt-2 text-[12px]">
          الدرجة {frac(result.correct, result.mcqTotal)} · صح {ar(result.correct)} · غلط {ar(result.wrong)} · متروك {ar(result.blank)} · الوقت {formatDuration(result.elapsedSec)}
        </p>
      </div>

      <PageHeader
        mark={<DoodleCheck />}
        icon={<Target size={20} />}
        title={'نتيجة ' + exam.title}
        subtitle={'اتسلّم ' + formatDateTime(result.submittedAt) + ' · الوقت ' + formatDuration(result.elapsedSec)}
        actions={
          <>
            <Link to={'/drill/wrong?exam=' + exam.id} className="btn-primary !py-2 !text-[12px]">
              <RotateCcw size={14} /> راجع أخطاءك
            </Link>
            <Link to={'/exam/' + exam.id} className="btn-ghost !py-2 !text-[12px]">
              الامتحان
            </Link>
            <button onClick={() => window.print()} className="btn-ghost no-print !py-2 !text-[12px]">
              <Printer size={14} /> تقرير PDF
            </button>
          </>
        }
      />

      <Card className="relative overflow-hidden">
        <span className="anim-stamp stamp absolute left-5 top-4 hidden rotate-[-8deg] rounded-[3px] border-2 border-accent2/70 px-3.5 py-1 text-[13px] font-bold leading-6 text-accent2/90 sm:block">
          ورقة مصحّحة
        </span>
        <div className="relative flex flex-wrap items-center gap-6">
          <Sticker name="paperStamp" className="order-last hidden h-[76px] w-auto shrink-0 sm:block" />
          <Ring
            value={(result.correct / Math.max(1, result.mcqTotal)) * 100}
            size={132}
            stroke={11}
            label={frac(result.correct, result.mcqTotal)}
            sub="الدرجة"
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline gap-2">
              <h2 className="num text-2xl font-extrabold">
                {pct((result.correct / Math.max(1, result.mcqTotal)) * 100)}
              </h2>
              <span className="text-sm font-semibold text-muted">من أسئلة الاختيار من متعدد</span>
              {delta !== null ? (
                <span
                  className={cn(
                    'num inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold',
                    delta >= 0 ? 'bg-good/12 text-good' : 'bg-bad/12 text-bad',
                  )}
                >
                  {delta >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
                  {pct(Math.abs(delta))} مقارنة بالمحاولة السابقة
                </span>
              ) : null}
            </div>
            <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
              <div className="rounded-2xl border border-good/30 bg-good/10 p-2.5 text-center">
                <div data-stat="correct" className="num text-lg font-extrabold text-good">{ar(result.correct)}</div>
                <div className="text-[10px] font-bold text-muted">صح</div>
              </div>
              <div className="rounded-2xl border border-bad/30 bg-bad/10 p-2.5 text-center">
                <div data-stat="wrong" className="num text-lg font-extrabold text-bad">{ar(result.wrong)}</div>
                <div className="text-[10px] font-bold text-muted">غلط</div>
              </div>
              <div className="rounded-2xl border border-line/50 bg-surface2/50 p-2.5 text-center">
                <div data-stat="blank" className="num text-lg font-extrabold">{ar(result.blank)}</div>
                <div className="text-[10px] font-bold text-muted">متروك</div>
              </div>
              <div className="rounded-2xl border border-accent/30 bg-accent/10 p-2.5 text-center">
                <div data-stat="accuracy" className="num text-lg font-extrabold text-accent">
                  {pct((result.correct / Math.max(1, result.correct + result.wrong)) * 100)}
                </div>
                <div className="text-[10px] font-bold text-muted">الدقة</div>
              </div>
            </div>
            <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-semibold text-muted">
              <span className="inline-flex items-center gap-1">
                <Clock3 size={12} /> {formatDuration(result.elapsedSec)}
              </span>
            </p>
          </div>
        </div>
        {result.writtenTotal > 0 ? (
          <p
            className="mt-3 flex items-start gap-1.5 text-[11px] font-semibold text-muted"
            data-essay-note
          >
            <FileText size={12} className="mt-0.5 shrink-0" />
            <span>
              التعبير اختياري:{' '}
              {result.writtenAnswered > 0
                ? 'كتبت ' + ar(result.writtenAnswered) + ' من ' + ar(result.writtenTotal) + ' — '
                : ar(result.writtenTotal) + ' سؤال — '}
              مش محسوب في الدرجة ولا في الدقة.
            </span>
          </p>
        ) : null}
        <div className="mt-4 border-t border-line pt-3.5">
          <MascotResult pct={(result.correct / Math.max(1, result.mcqTotal)) * 100} />
        </div>
      </Card>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h3 className="mb-4 t-section">الأداء لكل فرع</h3>
          <BranchBars items={branches} />
          <p className="mt-3 text-[10px] text-muted">
            التعبير اختياري — مش داخل في الدرجة ولا في نسبة الدقة، وبيتقيّم يدويًا.
          </p>
        </Card>

        <div className="space-y-3 sm:space-y-4">
          <Card>
            <h3 className="mb-3 t-section">أقوى وأضعف فروع</h3>
            {scored.length === 0 ? (
              <p className="text-xs text-muted">محتاج تجاوب أسئلة الاختيار من متعدد الأول.</p>
            ) : (
              <div className="space-y-2.5">
                {strongest ? (
                  <div className="flex items-center justify-between rounded-2xl border border-good/30 bg-good/10 p-3">
                    <span className="flex items-center gap-2 text-xs font-bold text-good">
                      <TrendingUp size={14} /> أقوى فرع
                    </span>
                    <span className="num text-xs font-extrabold">
                      {strongest.branch} · {pct(strongest.accuracy)}
                    </span>
                  </div>
                ) : null}
                {weakest ? (
                  <div className="flex items-center justify-between rounded-2xl border border-bad/30 bg-bad/10 p-3">
                    <span className="flex items-center gap-2 text-xs font-bold text-bad">
                      <TrendingDown size={14} /> أضعف فرع
                    </span>
                    <span className="num text-xs font-extrabold">
                      {weakest.branch} · {pct(weakest.accuracy)}
                    </span>
                  </div>
                ) : null}
              </div>
            )}
          </Card>

          <Card>
            <h3 className="mb-2 t-section">توزيع الإجابات</h3>
            <div className="flex h-3 w-full overflow-hidden rounded-full border border-line/60">
              <span style={{ width: (dist.correct / distTotal) * 100 + '%', background: 'rgb(var(--c-good))' }} />
              <span style={{ width: (dist.wrong / distTotal) * 100 + '%', background: 'rgb(var(--c-bad))' }} />
              <span style={{ width: (dist.blank / distTotal) * 100 + '%', background: 'rgb(var(--c-line))' }} />
            </div>
            <div className="mt-2 space-y-1 text-[11px] font-semibold">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ background: 'rgb(var(--c-good))' }} /> صح
                </span>
                <span className="num">{frac(dist.correct, distTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ background: 'rgb(var(--c-bad))' }} /> غلط
                </span>
                <span className="num">{frac(dist.wrong, distTotal)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-sm" style={{ background: 'rgb(var(--c-line))' }} /> متروك
                </span>
                <span className="num">{frac(dist.blank, distTotal)}</span>
              </div>
            </div>
          </Card>

          <Card>
            <h3 className="mb-3 t-section">مقارنة بالمحاولات السابقة</h3>
            {prev.length === 0 ? (
              <p className="text-xs text-muted">دي أول محاولة ليك في الامتحان ده.</p>
            ) : (
              <div className="space-y-2">
                {prev.slice(0, 3).map((h) => (
                  <div key={h.id} className="flex items-center justify-between text-[11px]">
                    <span className="text-muted">{formatDateTime(h.submittedAt)}</span>
                    <span className="num font-bold">
                      {frac(h.correct, h.mcqTotal)}
                    </span>
                  </div>
                ))}
                <div className="mt-2 rounded-xl border border-accent/25 bg-accent/8 p-2 text-center text-[11px] font-bold text-accent">
                  المحاولة الحالية: {frac(result.correct, result.mcqTotal)}
                </div>
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card>
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div>
            <h3 className="t-section">تطور مستواك في الامتحان ده</h3>
            <p className="t-meta mt-0.5">
              {attempts.length > 1
                ? ar(attempts.length) + ' محاولات — النسبة في كل محاولة'
                : 'أول محاولة — المحاولة الجاية هتترسم هنا للمقارنة'}
            </p>
          </div>
          <span className="num text-[11px] font-bold text-muted">
            أفضل {pct(Math.max(...attempts.map((h) => (h.correct / Math.max(1, h.mcqTotal)) * 100)))}
          </span>
        </div>
        <LineChart points={attemptPoints} height={150} />
      </Card>

      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="t-section">مراجعة سؤال بسؤال</h3>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
            {(
              [
                ['all', 'الكل'],
                ['wrong', 'غلط'],
                ['correct', 'صح'],
                ['blank', 'متروك'],
                ['written', 'تعبير'],
              ] as [Filter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={cn('chip whitespace-nowrap', filter === key && 'chip-active')}
              >
                {label} <span className="num opacity-70">{ar(counts[key])}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2.5">
          {filtered.map((q) => {
            const status = statusOf(result, q)
            const answer = result.perQuestion[q.id]
            const passage = getPassage(q.passageId)
            const open = !!openPassages[q.id]
            return (
              <div
                key={q.id}
                className={cn(
                  'rounded-2xl border p-3.5',
                  status === 'correct' && 'border-good/30 bg-good/6',
                  status === 'wrong' && 'border-bad/30 bg-bad/6',
                  status === 'blank' && 'border-line/50 bg-surface2/40',
                  status === 'written' && 'border-accent/25 bg-accent/6',
                )}
              >
                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                  <span className="num rounded-lg bg-surface2/70 px-2 py-0.5 text-[11px] font-extrabold">
                    {q.number}
                  </span>
                  <span className="text-[11px] font-bold text-muted">{q.branch}</span>
                  {q.lesson ? <span className="text-[10px] text-muted/80">· {q.lesson}</span> : null}
                  <span
                    className={cn(
                      'mr-auto inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold',
                      status === 'correct' && 'bg-good/15 text-good',
                      status === 'wrong' && 'bg-bad/15 text-bad',
                      status === 'blank' && 'bg-line/30 text-muted',
                      status === 'written' && 'bg-accent/15 text-accent',
                    )}
                  >
                    {status === 'correct' ? <CheckCircle2 size={11} /> : null}
                    {status === 'wrong' ? <XCircle size={11} /> : null}
                    {status === 'correct'
                      ? 'صحيحة'
                      : status === 'wrong'
                        ? 'خاطئة'
                        : status === 'blank'
                          ? 'متروكة'
                          : 'مقالي'}
                  </span>
                </div>

                <p className="content-text text-[14px] font-bold leading-8"><RichText text={q.text} /></p>

                {q.kind === 'mcq' ? (
                  <ExplanationPanel
                    question={q}
                    answer={{ choice: answer?.choice, text: answer?.text }}
                    className="mt-2"
                  />
                ) : (
                  <div className="mt-2 space-y-1.5">
                    <div className="rounded-xl border border-line/40 bg-surface/40 px-2.5 py-1.5 text-[12px] leading-6">
                      <span className="text-[10px] font-bold text-muted">إجابتك: </span>
                      {answer?.text?.trim() ? (
                        <span className="content-text">{answer.text}</span>
                      ) : (
                        <span className="text-muted">متروكة</span>
                      )}
                    </div>
                    <div className="rounded-xl border border-accent/30 bg-accent/8 px-2.5 py-1.5 text-[12px] leading-6">
                      <span className="text-[10px] font-bold text-accent">الإجابة النموذجية: </span>
                      {q.hasModelAnswer ? (
                        <span className="content-text">{q.answerKey}</span>
                      ) : (
                        <span className="text-muted">الكتاب مبيذكرش إجابة نموذجية لهذا السؤال</span>
                      )}
                    </div>
                  </div>
                )}

                {passage ? (
                  <div className="mt-2">
                    <button
                      onClick={() => setOpenPassages((p) => ({ ...p, [q.id]: !open }))}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-accent"
                    >
                      <BookOpen size={12} /> {open ? 'اخفِ القطعة' : 'اعرض القطعة'}
                    </button>
                    {open ? (
                      <div className="mt-2 rounded-xl border border-line/40 bg-surface2/40 p-3">
                        <PassageBody passage={passage} size={state.fontSize - 1} />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>
            )
          })}
          {filtered.length === 0 ? (
            <p className="py-6 text-center text-xs text-muted">مفيش أسئلة في التصنيف ده.</p>
          ) : null}
        </div>
      </Card>
    </div>
  )
}
