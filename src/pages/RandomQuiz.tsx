import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Shuffle, Sparkles } from 'lucide-react'
import { allQuestions, branches, exams, lessons } from '../data/content'
import { ar } from '../utils/format'
import { Card, PageHeader, cn } from '../components/ui'
import { DoodlePlane } from '../components/doodles'

export default function RandomQuiz() {
  const navigate = useNavigate()
  const [count, setCount] = useState(20)
  const [selBranches, setSelBranches] = useState<string[]>([])
  const [selLessons, setSelLessons] = useState<string[]>([])
  const [selExams, setSelExams] = useState<string[]>([])

  const pool = useMemo(
    () =>
      allQuestions.filter((q) => {
        if (selBranches.length && !selBranches.includes(q.branch)) return false
        if (selLessons.length && (!q.lesson || !selLessons.includes(q.lesson))) return false
        if (selExams.length && !selExams.includes(q.examId)) return false
        return true
      }),
    [selBranches, selLessons, selExams],
  )

  const toggle = (list: string[], value: string, setter: (v: string[]) => void) => {
    setter(list.includes(value) ? list.filter((v) => v !== value) : [...list, value])
  }

  const start = () => {
    const params = new URLSearchParams()
    params.set('count', String(Math.min(count, pool.length)))
    if (selBranches.length) params.set('branches', selBranches.join(','))
    if (selLessons.length) params.set('lessons', selLessons.join(','))
    if (selExams.length) params.set('exams', selExams.join(','))
    navigate('/drill/random?' + params.toString())
  }

  return (
    <div>
      <PageHeader
        mark={<DoodlePlane />}
        icon={<Sparkles size={20} />}
        title="اختبار عشوائي"
        subtitle="أسئلة عشوائية من المنهج كله — وكل سؤال بيظهر مع القطعة بتاعته زي الامتحان بالظبط"
      />

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 space-y-4">
          <div>
            <h3 className="mb-2 t-section">عدد الأسئلة</h3>
            <div className="flex flex-wrap gap-1.5">
              {[10, 20, 30, 50, 100].map((n) => (
                <button
                  key={n}
                  onClick={() => setCount(n)}
                  className={cn('chip !px-3.5 !py-1.5', count === n && 'chip-active')}
                >
                  <span className="num">{ar(n)}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 t-section">الفروع</h3>
            <div className="flex flex-wrap gap-1.5">
              {branches.map((b) => (
                <button
                  key={b}
                  onClick={() => toggle(selBranches, b, setSelBranches)}
                  className={cn('chip', selBranches.includes(b) && 'chip-active')}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 t-section">الدروس</h3>
            <div className="flex flex-wrap gap-1.5">
              {lessons.map((l) => (
                <button
                  key={l}
                  onClick={() => toggle(selLessons, l, setSelLessons)}
                  className={cn('chip', selLessons.includes(l) && 'chip-active')}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 t-section">الامتحانات</h3>
            <div className="flex flex-wrap gap-1.5">
              {exams.map((e) => (
                <button
                  key={e.id}
                  onClick={() => toggle(selExams, e.id, setSelExams)}
                  className={cn('chip', selExams.includes(e.id) && 'chip-active')}
                >
                  {e.title}
                </button>
              ))}
            </div>
          </div>
        </Card>

        <Card className="flex flex-col justify-between">
          <div>
            <h3 className="mb-2 t-section">الاختبار</h3>
            <div className="space-y-2 text-[12px] font-semibold text-muted">
              <div className="flex justify-between">
                <span>أسئلة متاحة</span>
                <span className="num font-extrabold text-ink">{ar(pool.length)}</span>
              </div>
              <div className="flex justify-between">
                <span>هيتم اختيار</span>
                <span className="num font-extrabold text-accent">{ar(Math.min(count, pool.length))}</span>
              </div>
              <div className="flex justify-between">
                <span>فروع مختارة</span>
                <span className="num font-extrabold">{selBranches.length || 'الكل'}</span>
              </div>
            </div>
            <p className="mt-3 rounded-xl border border-accent/25 bg-accent/8 p-2.5 text-[11px] leading-6 text-ink/80">
              الأسئلة بتتوزع بالترتيب حسب الامتحان والقسم، فأي سؤال بيجي مع القطعة اللي هو منها —
              مش هتلاقي سؤال لوحده من غير سياقه.
            </p>
          </div>
          <button onClick={start} disabled={pool.length === 0} className="btn-primary mt-4 w-full !py-3">
            <Shuffle size={16} /> ابدأ الاختبار
          </button>
        </Card>
      </div>
    </div>
  )
}
