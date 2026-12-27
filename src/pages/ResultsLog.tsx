import { Link } from 'react-router-dom'
import { ArrowLeft, BarChart3, Clock3, Trophy } from 'lucide-react'
import { useAppState } from '../storage/store'
import { examAverage } from '../analytics/stats'
import { ar, formatDateTime, formatDuration, frac, pct } from '../utils/format'
import { Bar, Card, EmptyState, PageHeader, StatTile } from '../components/ui'
import { getExam } from '../data/content'
import { DoodleCheck, DoodleStack } from '../components/doodles'

export default function ResultsLog() {
  const state = useAppState()
  const history = state.history
  const best = history.reduce(
    (acc, h) => Math.max(acc, h.mcqTotal ? (h.correct / h.mcqTotal) * 100 : 0),
    0,
  )
  const totalTime = history.reduce((acc, h) => acc + h.elapsedSec, 0)

  return (
    <div>
      <PageHeader
        mark={<DoodleCheck />}
        icon={<BarChart3 size={20} />}
        title="سجل النتائج"
        subtitle="كل محاولة سلمتها — بالدرجة والوقت والتاريخ"
        actions={
          <Link to="/progress" className="btn-ghost !py-2 !text-[12px]">
            متابعة التقدم <ArrowLeft size={14} />
          </Link>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile icon={<BarChart3 size={17} />} label="عدد المحاولات" value={ar(history.length)} />
        <StatTile
          icon={<Trophy size={17} />}
          label="متوسط الدرجات"
          tone="violet"
          empty={history.length === 0}
          value={history.length ? pct(examAverage(state)) : 'لسه مفيش محاولة'}
          hint={history.length ? undefined : 'بعد أول تسليم'}
        />
        <StatTile
          icon={<Trophy size={17} />}
          label="أفضل نتيجة"
          tone="good"
          empty={history.length === 0}
          value={history.length ? pct(best) : 'بتظهر بعد أول امتحان'}
          hint={history.length ? undefined : 'أعلى درجة توصلها'}
        />
        <StatTile
          icon={<Clock3 size={17} />}
          label="إجمالي وقت الامتحانات"
          tone="sky"
          empty={history.length === 0}
          value={history.length ? formatDuration(totalTime) : 'بيتحسب تلقائي'}
          hint={history.length ? undefined : 'مع كل امتحان تسلّمه'}
        />
      </div>

      {history.length === 0 ? (
        <EmptyState
          art={<DoodleStack />}
          icon={<BarChart3 size={22} />}
          title="مفيش نتائج لسه"
          body="أول ما تسلّم امتحان، النتيجة بتتسجل هنا تلقائيًا."
          action={
            <Link to="/exams" className="btn-primary">
              ابدأ امتحان
            </Link>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {history.map((h) => {
            const ratio = h.mcqTotal ? (h.correct / h.mcqTotal) * 100 : 0
            const exam = getExam(h.examId)
            return (
              <Link
                key={h.id}
                to={'/results/' + h.examId}
                className="card flex flex-wrap items-center gap-4 p-4 transition hover:border-accent/40"
              >
                <div className="min-w-[7rem]">
                  <div className="text-sm font-extrabold">{h.examTitle}</div>
                  <div className="text-[10px] text-muted">{formatDateTime(h.submittedAt)}</div>
                </div>
                <div className="min-w-[8rem] flex-1">
                  <div className="mb-1 flex items-center justify-between text-[10px] font-bold text-muted">
                    <span className="num">
                      {frac(h.correct, h.mcqTotal)}
                    </span>
                    <span className="num">{pct(ratio)}</span>
                  </div>
                  <Bar value={ratio} tone={ratio >= 70 ? 'good' : ratio >= 40 ? 'accent' : 'bad'} />
                </div>
                <div className="num flex items-center gap-3 text-[10px] font-bold text-muted">
                  <span className="text-good">{ar(h.correct)} صح</span>
                  <span className="text-bad">{ar(h.wrong)} غلط</span>
                  <span>{ar(h.blank)} متروك</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock3 size={11} /> {formatDuration(h.elapsedSec)}
                  </span>
                </div>
                {exam ? (
                  <span className="chip chip-active whitespace-nowrap">
                    راجع <ArrowLeft size={12} />
                  </span>
                ) : null}
              </Link>
            )
          })}
        </div>
      )}
    </div>
  )
}
