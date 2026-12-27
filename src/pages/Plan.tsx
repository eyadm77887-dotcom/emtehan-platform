import { Link } from 'react-router-dom'
import { ArrowLeft, BookOpen, CalendarDays, FileWarning, Sparkles, Target } from 'lucide-react'
import { allQuestions, branches, exams } from '../data/content'
import {
  branchStats,
  examProgressStats,
  overview,
  questionStatus,
  unresolvedMistakeQuestions,
} from '../analytics/stats'
import { setGoal, useAppState } from '../storage/store'
import { ar, frac, pct } from '../utils/format'
import { Bar, Card, PageHeader, cn } from '../components/ui'
import type { Question } from '../types'
import { DoodleCalendar } from '../components/doodles'
import { Sticker } from '../components/Sticker'

export default function Plan() {
  const state = useAppState()
  const ov = overview(state)
  const mistakes = unresolvedMistakeQuestions(state)
  const stats = branchStats(state)

  // الأسئلة المتبقية لكل فرع، مرتّبة بالأضعف أولًا
  const remainingByBranch = branches
    .map((branch) => {
      const qs = allQuestions.filter((q) => q.branch === branch && questionStatus(state, q) === 'none')
      const st = stats.find((s) => s.branch === branch)
      return { branch, questions: qs, accuracy: st?.accuracy ?? 0, attempted: (st?.correct ?? 0) + (st?.wrong ?? 0) }
    })
    .filter((b) => b.questions.length > 0)
    .sort((a, b) => a.accuracy - b.accuracy)

  const nextExam = [...exams]
    .map((exam) => ({ exam, stats: examProgressStats(exam, state) }))
    .filter((x) => x.stats.completionPct < 100)
    .sort((a, b) => a.stats.completionPct - b.stats.completionPct)[0]

  // خطة ٧ أيام: توزيع الأسئلة المتبقية على الأيام بدءًا بالأضعف
  const remaining: Question[] = remainingByBranch.flatMap((b) => b.questions)
  const perDay = Math.max(1, Math.ceil(remaining.length / 7))
  const days: { date: Date; items: { branch: string; count: number }[]; total: number }[] = []
  let cursor = 0
  for (let d = 0; d < 7; d++) {
    const slice = remaining.slice(cursor, cursor + perDay)
    cursor += perDay
    const date = new Date()
    date.setDate(date.getDate() + d)
    const byBranch = new Map<string, number>()
    for (const q of slice) byBranch.set(q.branch, (byBranch.get(q.branch) ?? 0) + 1)
    days.push({
      date,
      total: slice.length,
      items: [...byBranch.entries()].map(([branch, count]) => ({ branch, count })),
    })
  }

  const dayName = (d: Date) =>
    ['الأحد', 'الاتنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'][d.getDay()]

  return (
    <div className="space-y-6">
      <PageHeader
        mark={<DoodleCalendar />}
        icon={<Target size={20} />}
        title="خطة المراجعة"
        subtitle="خطة مبنية على اللي فاضل عندك فعلاً واللي إنت أضعف فيه — مش أرقام عشوائية"
      />
      <div className="mb-4 flex justify-start">
        <Sticker name="calendar" className="h-16 w-auto sm:h-20" />
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="t-section">هدف النهارده</h3>
            <p className="num mt-1 text-[12px] text-muted">
              {ar(ov.todayAnswered)} من {ar(ov.goal)} سؤال ·{' '}
              {ov.goalPct >= 100 ? 'خلصت الهدف' : 'فاضل ' + ar(Math.max(0, ov.goal - ov.todayAnswered))}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setGoal(ov.goal - 10)} className="btn-ghost !px-3 !py-1.5 !text-[12px]">
              −
            </button>
            <span className="num w-10 text-center text-sm font-extrabold">{ar(ov.goal)}</span>
            <button onClick={() => setGoal(ov.goal + 10)} className="btn-ghost !px-3 !py-1.5 !text-[12px]">
              +
            </button>
          </div>
        </div>
        <div className="mt-3">
          <Bar value={ov.goalPct} height="h-2.5" />
        </div>
      </Card>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        {mistakes.length > 0 ? (
          <Link to="/drill/wrong" className="card flex items-start gap-3 p-4 transition hover:border-bad/40">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-bad/12 text-bad">
              <FileWarning size={18} />
            </span>
            <div className="flex-1">
              <div className="text-[13px] font-extrabold">ابدأ بأخطائك</div>
              <div className="num text-[11px] text-muted">{ar(mistakes.length)} سؤال جاوبته غلط</div>
            </div>
            <ArrowLeft size={15} className="mt-1 text-muted" />
          </Link>
        ) : null}

        {remainingByBranch[0] ? (
          <Link
            to={'/drill/random?count=20&branches=' + encodeURIComponent(remainingByBranch[0].branch)}
            className="card flex items-start gap-3 p-4 transition hover:border-accent/40"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent/12 text-accent">
              <Sparkles size={18} />
            </span>
            <div className="flex-1">
              <div className="text-[13px] font-extrabold">أضعف فرع: {remainingByBranch[0].branch}</div>
              <div className="num text-[11px] text-muted">
                {ar(remainingByBranch[0].questions.length)} سؤال لسه ما جاوبتهوش
              </div>
            </div>
            <ArrowLeft size={15} className="mt-1 text-muted" />
          </Link>
        ) : null}

        {nextExam ? (
          <Link
            to={'/exam/' + nextExam.exam.id}
            className="card flex items-start gap-3 p-4 transition hover:border-accent2/40"
          >
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent2/12 text-accent2">
              <BookOpen size={18} />
            </span>
            <div className="flex-1">
              <div className="text-[13px] font-extrabold">كمّل {nextExam.exam.title}</div>
              <div className="num text-[11px] text-muted">
                {pct(nextExam.stats.completionPct)} مكتمل
              </div>
            </div>
            <ArrowLeft size={15} className="mt-1 text-muted" />
          </Link>
        ) : null}
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="flex items-center gap-2 t-section">
            <CalendarDays size={16} className="text-accent" /> خطة ٧ أيام
          </h3>
          <span className="num text-[10px] font-bold text-muted">
            {ar(remaining.length)} سؤال متبقي · {ar(perDay)}/يوم
          </span>
        </div>

        {remaining.length === 0 ? (
          <p className="rounded-2xl border border-good/30 bg-good/10 p-4 text-center text-[12px] font-bold text-good">
            جاوبت كل أسئلة المنهج! خلص الكلام — راجع أخطاءك أو اعمل اختبار عشوائي للتثبيت.
          </p>
        ) : (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
            {days.map((day, i) => (
              <div
                key={i}
                className={cn(
                  'rounded-2xl border p-3',
                  i === 0 ? 'border-accent/40 bg-accent/8' : 'border-line/40 bg-surface2/30',
                )}
              >
                <div className="mb-1 flex items-center justify-between">
                  <span className="text-[12px] font-extrabold">
                    {i === 0 ? 'النهارده' : dayName(day.date)}
                  </span>
                  <span className="num text-[10px] font-bold text-muted">
                    {frac(day.date.getDate(), day.date.getMonth() + 1)}
                  </span>
                </div>
                <div className="num mb-1.5 text-[10px] font-bold text-accent">{ar(day.total)} سؤال</div>
                <div className="space-y-1">
                  {day.items.map((item) => (
                    <div key={item.branch} className="flex items-center justify-between text-[10px] text-muted">
                      <span>{item.branch}</span>
                      <span className="num">{ar(item.count)}</span>
                    </div>
                  ))}
                  {day.items.length === 0 ? <span className="text-[10px] text-muted">راحة / مراجعة</span> : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
