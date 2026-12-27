import { useState } from 'react'
import { AlarmClock, ArrowLeft, BookOpen, CheckCircle2, Clock3, Flag, Save, ShieldCheck } from 'lucide-react'
import type { Exam, Question } from '../types'
import { ar, formatDuration } from '../utils/format'
import { Mascot } from './Mascot'
import { cn } from './ui'

/**
 * شاشة التعليمات قبل بداية الامتحان — مرة واحدة لكل امتحان.
 * بتشرح الشكل والوقت والمؤقت الاختياري قبل ما الطالب يدخل على الأسئلة.
 */
export function ExamIntro({
  exam,
  questions,
  onStart,
}: {
  exam: Exam
  questions: Question[]
  onStart: (timerOn: boolean) => void
}) {
  const [timerOn, setTimerOn] = useState(false)
  const scored = questions.filter((q) => q.kind !== 'written').length
  const written = questions.length - scored
  const minutes = Math.max(5, Math.round(questions.length * 1.1))
  const sections = exam.sections.map((s) => ({
    branch: s.branch,
    lesson: s.lesson,
    count: s.questionIds.length,
    hasPassage: !!s.passageId,
  }))

  return (
    <div className="mx-auto w-full max-w-2xl py-2">
      <div className="card-lead fold-corner p-4 sm:p-6">
        <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[3px] border-2 border-ink/70 bg-surface2">
            <span className="num text-[22px] font-bold leading-none">{ar(exam.number)}</span>
          </div>
          <div className="min-w-0 flex-1">
            <p className="kicker">قبل ما تبدأ</p>
            <h1 className="book-title mt-1 text-[22px] font-bold leading-8 sm:text-[26px]">
              {exam.title}
            </h1>
            <p className="t-meta mt-1">
              {ar(scored)} سؤال محسوب · {ar(written)} تعبير اختياري · ≈ {ar(minutes)} دقيقة
            </p>
          </div>
          <Mascot name="mascot-boy-think" className="hidden h-16 w-auto shrink-0 sm:block" />
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {sections.map((s, i) => (
            <span
              key={s.branch + (s.lesson ?? '') + i}
              className="chip !gap-1 !bg-surface2/60"
              title={s.lesson ?? undefined}
            >
              {s.hasPassage ? <BookOpen size={11} className="shrink-0 text-accent" /> : null}
              {s.branch}
              <span className="num font-bold text-ink/80">{ar(s.count)}</span>
            </span>
          ))}
        </div>

        <ul className="mt-3 space-y-1.5 text-[12px] leading-6 text-ink/85">
          <li className="flex items-start gap-2">
            <Save size={14} className="mt-1 shrink-0 text-accent" />
            <span>إجاباتك بتتحفظ لوحدها على الجهاز، ولو قفلت الصفحة تكمّل من نفس السؤال.</span>
          </li>
          <li className="flex items-start gap-2">
            <Flag size={14} className="mt-1 shrink-0 text-warn" />
            <span>علّم أي سؤال للمراجعة وارجع له من لوحة الأسئلة قبل التسليم.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 size={14} className="mt-1 shrink-0 text-good" />
            <span>التسليم بيعرض لك الأسئلة اللي سبتها قبل ما تأكّد.</span>
          </li>
          <li className="flex items-start gap-2">
            <ShieldCheck size={14} className="mt-1 shrink-0 text-ink/70" />
            <span>القطعة بتفضل ظاهرة جنب أسئلتها، والتعبير اختياري ومش محسوب في الدرجة.</span>
          </li>
        </ul>

        {/* مؤقت اختياري */}
        <div className="mt-3 rounded-[3px] border border-line bg-surface2/40 p-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-[12.5px] font-bold">
                <AlarmClock size={14} className={timerOn ? 'text-cta' : 'text-muted'} /> مؤقت اختياري
              </div>
              <p className="t-meta mt-1">
                {timerOn
                  ? 'هيعدّ تنازليًا من ' + formatDuration(minutes * 60) + ' ويسلّم لوحده لما يخلص.'
                  : 'من غير مؤقت: الوقت بيتسجل بس، ومش بيوقف الامتحان.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={timerOn}
              onClick={() => setTimerOn((v) => !v)}
              className={cn(
                'relative h-7 w-12 shrink-0 rounded-full border transition',
                timerOn ? 'border-cta bg-cta' : 'border-line bg-surface',
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 h-5 w-5 rounded-full bg-surface shadow transition-all',
                  timerOn ? 'right-6' : 'right-0.5',
                )}
              />
            </button>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row-reverse sm:items-center">
          <button onClick={() => onStart(timerOn)} className="btn-primary btn-xl w-full sm:flex-1">
            ابدأ الامتحان
          </button>
          <a href="#/exams" className="btn-ghost w-full !py-3 sm:w-auto sm:px-5">
            <ArrowLeft size={15} /> رجوع
          </a>
        </div>
        <p className="t-meta mt-2 flex items-center gap-1">
          <Clock3 size={11} /> الوقت المقترح {ar(minutes)} دقيقة، وتقدر تسلّم في أي وقت.
        </p>
      </div>
    </div>
  )
}
