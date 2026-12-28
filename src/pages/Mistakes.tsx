import { Link } from 'react-router-dom'
import { FileWarning, Play, RotateCcw } from 'lucide-react'
import { unresolvedMistakeQuestions } from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { Card, EmptyState, PageHeader } from '../components/ui'
import type { Question } from '../types'
import { DoodleBook, DoodleHandPencil } from '../components/doodles'
import { TipStrip } from '../components/Mascot'
import { RichText } from '../components/RichText'

export default function Mistakes() {
  const state = useAppState()
  const list = unresolvedMistakeQuestions(state)

  const byExam = new Map<string, Question[]>()
  for (const q of list) {
    const arr = byExam.get(q.examTitle) ?? []
    arr.push(q)
    byExam.set(q.examTitle, arr)
  }

  return (
    <div>
      <PageHeader
        mark={<DoodleHandPencil />}
        icon={<FileWarning size={20} />}
        title="مراجعة الأخطاء"
        subtitle="الأسئلة اللي جاوبتها غلط ولسه محتاجة مراجعة — بتفضل هنا لحد ما تظبطها"
        actions={
          list.length > 0 ? (
            <Link to="/drill/wrong" className="btn-primary !py-2 !text-[12px]">
              <Play size={14} /> ابدأ جلسة المراجعة
            </Link>
          ) : null
        }
      />

      <div className="mb-4">
        <TipStrip who="tip-boy-check" />
      </div>

      {list.length === 0 ? (
        <EmptyState
          art={<DoodleBook />}
          icon={<FileWarning size={22} />}
          title="مفيش أخطاء معلّقة"
          body="أول ما تجاوب سؤال غلط في امتحان أو مراجعة، هيتسجل هنا تلقائيًا."
          action={
            <Link to="/exams" className="btn-primary">
              ابدأ امتحان
            </Link>
          }
        />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <Card className="!p-4 text-center">
              <div className="num text-2xl font-extrabold text-bad">{ar(list.length)}</div>
              <div className="text-[10px] font-bold text-muted">سؤال محتاج مراجعة</div>
            </Card>
            <Card className="!p-4 text-center">
              <div className="num text-2xl font-extrabold">{ar(byExam.size)}</div>
              <div className="text-[10px] font-bold text-muted">امتحان فيه أخطاء</div>
            </Card>
            <Card className="!p-4 text-center">
              <div className="num text-2xl font-extrabold text-violet">{ar(state.favorites.length)}</div>
              <div className="text-[10px] font-bold text-muted">سؤال محفوظ</div>
            </Card>
          </div>

          {[...byExam.entries()].map(([title, items]) => (
            <Card key={title}>
              <div className="mb-3 flex items-center justify-between">
                <h3 className="t-section">{title}</h3>
                <span className="num chip">{ar(items.length)} سؤال</span>
              </div>
              <div className="space-y-2">
                {items.map((q) => (
                  <div
                    key={q.id}
                    className="flex items-start gap-2.5 rounded-2xl border border-line/40 bg-surface2/30 p-3"
                  >
                    <span className="num grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-bad/12 text-[10px] font-extrabold text-bad">
                      {q.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="content-text line-clamp-2 text-[13px] font-bold leading-7"><RichText text={q.text} /></p>
                      <p className="text-[10px] text-muted">
                        {q.branch}
                        {q.lesson ? ' · ' + q.lesson : ''} · الصحيحة: {q.answerKey}
                      </p>
                    </div>
                    <Link
                      to={'/drill/single?q=' + q.id}
                      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-line/50 text-muted"
                    >
                      <RotateCcw size={13} />
                    </Link>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
