import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Flame,
  ListChecks,
  Play,
  Target,
  TrendingUp,
} from 'lucide-react'
import { exams, META, TOTAL_QUESTIONS } from '../data/content'
import { examProgressStats, overview } from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar, formatDate } from '../utils/format'
import { Bar, Card, Ratio, Ring, StatTile } from '../components/ui'
import { ExamCard } from '../components/ExamCard'

export default function Home() {
  const state = useAppState()
  const ov = overview(state)

  const started = exams
    .map((exam) => ({ exam, progress: state.progress[exam.id] }))
    .filter((x) => x.progress && Object.keys(x.progress.answers ?? {}).length > 0)
    .sort((a, b) => (b.progress!.updatedAt ?? 0) - (a.progress!.updatedAt ?? 0))

  const target = started[0]?.exam ?? exams[0]
  const targetStats = examProgressStats(target, state)

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold text-muted">{formatDate(Date.now())}</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-[28px]">
            أهلًا بك في منصة المراجعة
          </h1>
          <p className="mt-1 text-sm text-muted">
            {META.grade} · {META.term} · {ar(TOTAL_QUESTIONS)} سؤال في {ar(exams.length)} امتحانات
          </p>
        </div>
        <Link to="/plan" className="btn-soft !py-2 !text-[12px]">
          <Target size={15} /> خطة النهارده
        </Link>
      </div>

      {/* كمّل آخر امتحان */}
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-gradient-to-br from-accent/25 via-accent2/10 to-transparent blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 h-56 w-56 rounded-full bg-violet/15 blur-3xl" />
        <div className="relative flex flex-wrap items-center justify-between gap-5">
          <div className="min-w-0 flex-1">
            <span className="chip chip-active mb-2">
              <Play size={12} /> كمّل آخر امتحان
            </span>
            <h2 className="text-lg font-extrabold sm:text-xl">{target.title}</h2>
            <p className="num mt-1 flex flex-wrap items-center gap-x-1.5 text-[12px] font-semibold text-muted">
              <span>وقفت عند سؤال {ar(Math.min((state.progress[target.id]?.currentIndex ?? 0) + 1, targetStats.total))}</span>
              <span>· خلّصت</span>
              <Ratio a={targetStats.answered} b={targetStats.total} />
              <span>سؤال</span>
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <Link to={'/exam/' + target.id} className="btn-primary !py-2.5">
                <Play size={15} /> {targetStats.answered > 0 ? 'كمّل من حيث وقفت' : 'ابدأ الامتحان'}
              </Link>
              <Link to={'/practice/' + target.id} className="btn-ghost !py-2.5">
                <BookOpenCheck size={15} /> وضع المراجعة
              </Link>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Ring value={ov.completionPct} label={ar(Math.round(ov.completionPct)) + '٪'} sub="التقدم الكلي" size={104} />
          </div>
        </div>
      </div>

      {/* الإحصائيات */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          icon={<TrendingUp size={17} />}
          label="نسبة التقدم"
          value={ar(Math.round(ov.completionPct)) + '٪'}
          hint={ar(ov.answeredQuestions) + ' سؤال من ' + ar(ov.totalQuestions)}
        />
        <StatTile
          icon={<CheckCircle2 size={17} />}
          label="امتحانات مكتملة"
          value={ar(ov.completedExams) + ' / ' + ar(ov.totalExams)}
          hint={ov.completedExams > 0 ? 'عاش يا بطل' : 'ابدأ أول امتحان'}
          tone="good"
        />
        <StatTile
          icon={<ListChecks size={17} />}
          label="أسئلة تمت الإجابة"
          value={ar(ov.answeredQuestions)}
          hint={'الباقي ' + ar(ov.totalQuestions - ov.answeredQuestions)}
          tone="sky"
        />
        <StatTile
          icon={<BarChart3 size={17} />}
          label="دقة الإجابات"
          value={ov.correctAnswers + ov.wrongAnswers > 0 ? ar(Math.round(ov.accuracy)) + '٪' : '—'}
          hint={
            ov.correctAnswers + ov.wrongAnswers > 0
              ? ar(ov.correctAnswers) + ' صح · ' + ar(ov.wrongAnswers) + ' غلط'
              : 'لسه مفيش إجابات'
          }
          tone="violet"
        />
      </div>

      {/* ستريك + هدف */}
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <Card className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold text-muted">
              <Flame size={14} className="text-warn" /> Study streak
            </div>
            <div className="num mt-2 text-3xl font-extrabold">
              {ar(ov.streak)} <span className="text-sm font-bold text-muted">يوم متتالي</span>
            </div>
            <p className="mt-1 text-[11px] text-muted">
              {ov.streak > 0
                ? 'كمّل النهارده كمان علشان السلسلة تكبر'
                : 'ابدأ سلسلة جديدة — أي سؤال النهارده يفتحها'}
            </p>
          </div>
          <div className="grid h-16 w-16 place-items-center rounded-2xl bg-warn/12 text-warn ring-1 ring-warn/25">
            <Flame size={30} />
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-muted">
              <Target size={14} className="text-accent" /> الهدف اليومي
            </span>
            <span className="num text-accent">
              {ar(ov.todayAnswered)} / {ar(ov.goal)} سؤال
            </span>
          </div>
          <div className="mt-3">
            <Bar value={ov.goalPct} height="h-2.5" />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-muted">
            <span>
              {ov.goalPct >= 100
                ? 'خلصت هدف النهارده'
                : 'فاضل ' + ar(Math.max(0, ov.goal - ov.todayAnswered)) + ' سؤال'}
            </span>
            <Link to="/plan" className="text-accent">
              عدّل الخطة
            </Link>
          </div>
        </Card>
      </div>

      {/* كروت الامتحانات */}
      <div>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-extrabold">الامتحانات</h2>
          <Link to="/exams" className="flex items-center gap-1 text-[11px] font-bold text-muted hover:text-accent">
            كل الامتحانات <ArrowLeft size={13} />
          </Link>
        </div>
        <div className="grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {exams.map((exam) => {
            const s = examProgressStats(exam, state)
            return (
              <ExamCard
                key={exam.id}
                exam={exam}
                answered={s.answered}
                total={s.total}
                completionPct={s.completionPct}
                lastResult={s.lastResult}
              />
            )
          })}
        </div>
      </div>

      <p className="pb-1 text-center text-[11px] font-semibold text-muted">
        إياد محمد — صاحب المنصة
      </p>
      <p className="pb-2 text-center text-[10px] leading-5 text-muted">
        المحتوى منقول حرفيًا من كتاب الامتحان {META.year} — {ar(META.source_pages)} صفحة. الأخطاء
        المطبعية في الكتاب متسجلة في «ملاحظات على الكتاب» ومش متعدّلة.
      </p>
    </div>
  )
}
