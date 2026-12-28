import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, LayoutGrid, Search } from 'lucide-react'
import { allQuestions, branches, exams, lessons } from '../data/content'
import { questionAnswer, questionStatus } from '../analytics/stats'
import { toggleFavorite, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { Card, PageHeader, cn } from '../components/ui'
import { DoodleStack } from '../components/doodles'
import { Sticker } from '../components/Sticker'
import { RichText } from '../components/RichText'

export default function QuestionBank() {
  const state = useAppState()
  const [branch, setBranch] = useState('all')
  const [lesson, setLesson] = useState('all')
  const [exam, setExam] = useState('all')
  const [kind, setKind] = useState('all')
  const [status, setStatus] = useState('all')
  const [term, setTerm] = useState('')
  const [limit, setLimit] = useState(24)

  const filtered = useMemo(() => {
    const t = term.trim()
    return allQuestions.filter((q) => {
      if (branch !== 'all' && q.branch !== branch) return false
      if (lesson !== 'all' && q.lesson !== lesson) return false
      if (exam !== 'all' && q.examId !== exam) return false
      if (kind !== 'all' && q.kind !== kind) return false
      const st = questionStatus(state, q)
      if (status === 'answered' && st === 'none') return false
      if (status === 'unanswered' && st !== 'none') return false
      if (status === 'wrong' && st !== 'wrong') return false
      if (status === 'correct' && st !== 'correct') return false
      if (t) {
        const hay = [q.text, q.lesson ?? '', q.branch, ...q.options.map((o) => o.text)].join(' ')
        if (!hay.includes(t)) return false
      }
      return true
    })
  }, [branch, lesson, exam, kind, status, term, state])

  const shown = filtered.slice(0, limit)

  return (
    <div>
      <PageHeader
        mark={<DoodleStack />}
        icon={<LayoutGrid size={20} />}
        title="بنك الأسئلة"
        subtitle={ar(allQuestions.length) + ' سؤال من الخمس امتحانات — فلتر بالمكان اللي عايز تراجعه'}
        actions={
          <Link to="/search" className="btn-ghost !py-2 !text-[12px]">
            <Search size={14} /> بحث متقدم
          </Link>
        }
      />
      <div className="mb-4 flex justify-start">
        <Sticker name="indexBox" className="h-16 w-auto sm:h-20" />
      </div>

      <Card className="mb-4 !p-4">
        <div className="mb-3 flex items-center gap-2">
          <Search size={15} className="text-muted" />
          <input
            value={term}
            onChange={(e) => {
              setTerm(e.target.value)
              setLimit(24)
            }}
            placeholder="دوّر بكلمة في السؤال أو الخيارات…"
            className="field !py-2 !text-[13px]"
          />
        </div>

        <div className="space-y-2.5">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="shrink-0 text-[10px] font-bold text-muted">الفرع</span>
            <button
              onClick={() => setBranch('all')}
              className={cn('chip shrink-0', branch === 'all' && 'chip-active')}
            >
              الكل
            </button>
            {branches.map((b) => (
              <button
                key={b}
                onClick={() => setBranch(b)}
                className={cn('chip shrink-0 whitespace-nowrap', branch === b && 'chip-active')}
              >
                {b}
              </button>
            ))}
          </div>

          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-1">
            <span className="shrink-0 text-[10px] font-bold text-muted">الدرس</span>
            <button
              onClick={() => setLesson('all')}
              className={cn('chip shrink-0', lesson === 'all' && 'chip-active')}
            >
              الكل
            </button>
            {lessons.map((l) => (
              <button
                key={l}
                onClick={() => setLesson(l)}
                className={cn('chip shrink-0 whitespace-nowrap', lesson === l && 'chip-active')}
              >
                {l}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[10px] font-bold text-muted">الامتحان</span>
            <button onClick={() => setExam('all')} className={cn('chip', exam === 'all' && 'chip-active')}>
              الكل
            </button>
            {exams.map((e) => (
              <button
                key={e.id}
                onClick={() => setExam(e.id)}
                className={cn('chip', exam === e.id && 'chip-active')}
              >
                {ar(e.number)}
              </button>
            ))}
            <span className="mr-2 text-[10px] font-bold text-muted">النوع</span>
            {[
              ['all', 'الكل'],
              ['mcq', 'اختيار'],
              ['written', 'تعبير'],
            ].map(([k, l]) => (
              <button key={k} onClick={() => setKind(k)} className={cn('chip', kind === k && 'chip-active')}>
                {l}
              </button>
            ))}
            <span className="mr-2 text-[10px] font-bold text-muted">الحالة</span>
            {[
              ['all', 'الكل'],
              ['unanswered', 'متروك'],
              ['correct', 'صح'],
              ['wrong', 'غلط'],
            ].map(([k, l]) => (
              <button key={k} onClick={() => setStatus(k)} className={cn('chip', status === k && 'chip-active')}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </Card>

      <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-muted">
        <span className="num">
          {ar(filtered.length)} سؤال مطابق — بتعرض {ar(shown.length)}
        </span>
        <Link to="/random" className="text-accent">
          اختبار عشوائي من الفلتر
        </Link>
      </div>

      <div className="space-y-2">
        {shown.map((q) => {
          const st = questionStatus(state, q)
          const answer = questionAnswer(state, q)
          const favorite = state.favorites.includes(q.id)
          return (
            <div key={q.id} data-qid={q.id} className="card flex items-start gap-3 p-3.5">
              <span className="num mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2/70 text-[11px] font-extrabold">
                {q.number}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-muted">
                  <span>{q.examTitle}</span>
                  <span>· {q.branch}</span>
                  {q.lesson ? <span>· {q.lesson}</span> : null}
                  {q.kind === 'written' ? <span className="text-accent">· مقالي</span> : null}
                  {st === 'correct' ? <span className="text-good">· جاوبتها صح</span> : null}
                  {st === 'wrong' ? <span className="text-bad">· جاوبتها غلط</span> : null}
                  {st === 'written' ? <span className="text-accent">· فيها إجابة</span> : null}
                </div>
                <p className="content-text line-clamp-2 text-[14px] font-bold leading-7"><RichText text={q.text} /></p>
                {answer?.choice ? (
                  <p className="mt-0.5 text-[10px] text-muted">إجابتك: {answer.choice}</p>
                ) : null}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={() => toggleFavorite(q.id)}
                  className={cn(
                    'grid h-8 w-8 place-items-center rounded-lg border transition',
                    favorite ? 'border-violet/50 bg-violet/15 text-violet' : 'border-line/50 text-muted',
                  )}
                  aria-label="حفظ"
                >
                  <Bookmark size={13} fill={favorite ? 'currentColor' : 'none'} />
                </button>
                <Link
                  to={'/drill/single?q=' + q.id}
                  className="rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-[11px] font-bold text-accent"
                >
                  افتح
                </Link>
              </div>
            </div>
          )
        })}
      </div>

      {shown.length < filtered.length ? (
        <button onClick={() => setLimit((l) => l + 24)} className="btn-ghost mx-auto mt-4 flex">
          اعرض المزيد ({ar(filtered.length - shown.length)})
        </button>
      ) : null}
    </div>
  )
}
