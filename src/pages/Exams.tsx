import { useMemo, useState } from 'react'
import { ClipboardList, Info } from 'lucide-react'
import { exams, META, SCORED_QUESTIONS, WRITTEN_QUESTIONS } from '../data/content'
import { attemptsOf, bestResult, examProgressStats, examStatus, latestResult } from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { ExamCard } from '../components/ExamCard'
import { EmptyState, Notice, PageHeader } from '../components/ui'
import { DoodleCalendar } from '../components/doodles'
import { Mascot } from '../components/Mascot'
import type { ExamStatus } from '../analytics/stats'
import { cn } from '../components/ui'

type Filter = 'all' | 'new' | 'active' | 'submitted'

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'الكل' },
  { key: 'new', label: 'لم يبدأ' },
  { key: 'active', label: 'قيد الحل' },
  { key: 'submitted', label: 'تم التسليم' },
]

export default function Exams() {
  const state = useAppState()
  const [filter, setFilter] = useState<Filter>('all')

  const rows = useMemo(
    () =>
      exams.map((exam) => {
        const stats = examProgressStats(exam, state)
        return {
          exam,
          stats,
          status: examStatus(state, exam.id) as ExamStatus,
          last: latestResult(state, exam.id),
          best: bestResult(state, exam.id),
          attempts: attemptsOf(state, exam.id).length,
        }
      }),
    [state],
  )

  const counts: Record<Filter, number> = {
    all: rows.length,
    new: rows.filter((r) => r.status === 'new').length,
    active: rows.filter((r) => r.status === 'active').length,
    submitted: rows.filter((r) => r.status === 'submitted').length,
  }

  const visible = rows.filter((r) => (filter === 'all' ? true : r.status === filter))

  return (
    <div>
      <PageHeader
        mark={<DoodleCalendar />}
        icon={<ClipboardList size={20} />}
        title="الامتحانات"
        subtitle={
          ar(exams.length) +
          ' امتحانات من كتاب الامتحان ' +
          META.year +
          ' — ' +
          ar(SCORED_QUESTIONS) +
          ' سؤال محسوب + ' +
          ar(WRITTEN_QUESTIONS) +
          ' تعبير اختياري'
        }
      />

      {/* فلاتر الحالة */}
      <div className="mb-4 flex flex-wrap items-center gap-1.5">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            aria-pressed={filter === f.key}
            className={cn('chip !py-1.5', filter === f.key && 'chip-active')}
          >
            {f.label}
            <span className="num opacity-60">{ar(counts[f.key])}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          art={<Mascot name="mascot-girl-think" className="h-24 w-auto" />}
          title={
            filter === 'submitted'
              ? 'لسه ما سلّمتش امتحان'
              : filter === 'active'
                ? 'مفيش امتحان بدأته ولسه مكمّلش'
                : 'كل الامتحانات بدأت خلاص'
          }
          body={
            filter === 'submitted'
              ? 'أول ما تسلّم امتحان هيظهر هنا بدرجته وختم «تم الحل».'
              : filter === 'active'
                ? 'الامتحان اللي بتقف في نصه بيظهر هنا لحد ما تسلّمه.'
                : 'اختار «الكل» وشوف الامتحانات المتاحة.'
          }
          action={
            <button onClick={() => setFilter('all')} className="btn-ghost">
              عرض كل الامتحانات
            </button>
          }
        />
      ) : (
        <div className="stagger grid gap-3 sm:gap-4 md:grid-cols-2 xl:grid-cols-3">
          {visible.map(({ exam, stats, status, last, best, attempts }) => (
            <ExamCard
              key={exam.id}
              exam={exam}
              status={status}
              answered={stats.answered}
              total={stats.total}
              completionPct={stats.completionPct}
              lastResult={last}
              bestResult={best}
              attempts={attempts}
            />
          ))}
        </div>
      )}

      <div className="mt-4">
        <Notice icon={<Info size={15} />}>
          كل امتحان فيه أقسام (قراءة، نصوص، قصة، أدب، بلاغة، نحو، تعبير) والقطعة بتفضل ظاهرة مع
          أسئلتها. المقالي مش بيتصحح آليًا — بتشوف الإجابة النموذجية بعد التسليم.
        </Notice>
      </div>
    </div>
  )
}
