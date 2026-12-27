import { Link } from 'react-router-dom'
import { BarChart3, CheckCircle2, Clock3, Flame, Target, TrendingUp } from 'lucide-react'
import { exams } from '../data/content'
import {
  branchStats,
  dailySeries,
  examAverage,
  examProgressStats,
  overview,
  scoreSeries,
} from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar, frac, pct } from '../utils/format'
import { Bar, Card, PageHeader, StatTile } from '../components/ui'
import { BranchBars, DailyBars, LineChart } from '../components/charts'
import { DoodleStack } from '../components/doodles'

export default function Progress() {
  const state = useAppState()
  const ov = overview(state)
  const series = scoreSeries(state)
  const daily = dailySeries(state, 14)
  const branches = branchStats(state)

  return (
    <div className="space-y-6">
      <PageHeader
        mark={<DoodleStack />}
        icon={<TrendingUp size={20} />}
        title="متابعة التقدم"
        subtitle="كل رقم هنا محسوب من نشاطك الحقيقي — مفيش أرقام وهمية"
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          icon={<CheckCircle2 size={17} />}
          label="أسئلة تمت الإجابة"
          value={ar(ov.answeredQuestions)}
          hint={'من ' + ar(ov.totalQuestions) + ' سؤال'}
        />
        <StatTile
          icon={<BarChart3 size={17} />}
          label="دقة الإجابات"
          tone="good"
          empty={ov.correctAnswers + ov.wrongAnswers === 0}
          value={ov.correctAnswers + ov.wrongAnswers > 0 ? pct(ov.accuracy) : 'بتظهر بعد أول إجابة'}
          hint={
            ov.correctAnswers + ov.wrongAnswers > 0
              ? ar(ov.correctAnswers) + ' صح · ' + ar(ov.wrongAnswers) + ' غلط'
              : 'لسه مفيش إجابات مصحّحة'
          }
          action={
            ov.correctAnswers + ov.wrongAnswers === 0
              ? { to: '/exams', label: 'ابدأ امتحان' }
              : undefined
          }
        />
        <StatTile
          icon={<Target size={17} />}
          label="متوسط الامتحانات"
          tone="violet"
          empty={state.history.length === 0}
          value={state.history.length ? pct(examAverage(state)) : 'لسه مفيش نتائج'}
          hint={state.history.length ? ar(state.history.length) + ' محاولة' : 'بعد أول امتحان تسلّمه'}
          action={state.history.length === 0 ? { to: '/exams', label: 'ابدأ امتحان' } : undefined}
        />
        <StatTile
          icon={<Flame size={17} />}
          label="ستريك"
          value={ar(ov.streak) + ' يوم'}
          hint={'النهارده: ' + ar(ov.todayAnswered) + ' سؤال'}
          tone="warn"
        />
      </div>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="t-section">تطور الدرجات</h3>
            <span className="num text-[10px] font-bold text-muted">{ar(series.length)} محاولة</span>
          </div>
          <LineChart points={series.map((s) => ({ label: s.label, pct: s.pct }))} />
        </Card>

        <Card>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="t-section">نشاط آخر ١٤ يوم</h3>
            <span className="num flex items-center gap-1 text-[10px] font-bold text-muted">
              <Clock3 size={11} /> أسئلة/يوم
            </span>
          </div>
          <DailyBars data={daily} />
        </Card>
      </div>

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <Card>
          <h3 className="mb-4 t-section">الدقة لكل فرع</h3>
          <BranchBars items={branches} />
        </Card>

        <Card>
          <h3 className="mb-3 t-section">إكمال الامتحانات</h3>
          <div className="space-y-3">
            {exams.map((exam) => {
              const s = examProgressStats(exam, state)
              return (
                <Link key={exam.id} to={'/exam/' + exam.id} className="block">
                  <div className="mb-1 flex items-center justify-between text-[11px] font-bold">
                    <span>{exam.title}</span>
                    <span className="num text-muted">
                      {frac(s.answered, s.total)} · {pct(s.completionPct)}
                    </span>
                  </div>
                  <Bar value={s.completionPct} tone={s.completionPct === 100 ? 'good' : 'accent'} />
                </Link>
              )
            })}
          </div>
        </Card>
      </div>
    </div>
  )
}
