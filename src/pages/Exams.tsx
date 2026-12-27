import { ClipboardList, Info } from 'lucide-react'
import { exams, META, SCORED_QUESTIONS, WRITTEN_QUESTIONS } from '../data/content'
import { examProgressStats } from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { ExamCard } from '../components/ExamCard'
import { Notice, PageHeader } from '../components/ui'
import { DoodleCalendar } from '../components/doodles'
import { Sticker } from '../components/Sticker'

export default function Exams() {
  const state = useAppState()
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
      <div className="mb-4 flex justify-start">
        <Sticker name="book" className="h-16 w-auto sm:h-20" />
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
      <div className="mt-4">
        <Notice icon={<Info size={15} />}>
          كل امتحان فيه أقسام (قراءة، نصوص، قصة، أدب، بلاغة، نحو، تعبير) والقطعة بتفضل ظاهرة مع
          أسئلتها. المقالي مش بيتصحح آليًا — بتشوف الإجابة النموذجية بعد التسليم.
        </Notice>
      </div>
    </div>
  )
}
