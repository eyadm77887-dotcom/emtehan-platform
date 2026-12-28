import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, FileWarning, Sparkles, XCircle } from 'lucide-react'
import { allQuestions, getQuestion, questionsOfExam } from '../data/content'
import {
  dueReviewQuestions,
  favoriteQuestions,
  latestResult,
  unresolvedMistakeQuestions,
} from '../analytics/stats'
import { recordAttempt, recordReview, toggleFavorite, useAppState } from '../storage/store'
import { evaluate } from '../scoring/score'
import { ar, shuffle } from '../utils/format'
import { SessionView } from '../components/SessionView'
import { Card, EmptyState, PageHeader } from '../components/ui'
import type { AnswerState, Question } from '../types'
import { DoodleHandPencil } from '../components/doodles'
import { Mascot } from '../components/Mascot'

function sortForPassages(list: Question[]): Question[] {
  // الحفاظ على علاقة السؤال بقطعته: ترتيب حسب الامتحان ثم القسم ثم رقم السؤال
  return [...list].sort((a, b) => {
    if (a.examId !== b.examId) return a.globalOrder - b.globalOrder
    if (a.sectionIndex !== b.sectionIndex) return a.sectionIndex - b.sectionIndex
    return a.order - b.order
  })
}

export default function Drill() {
  const { kind } = useParams()
  const [params] = useSearchParams()
  const state = useAppState()
  const navigate = useNavigate()
  const [answers, setAnswers] = useState<Record<string, AnswerState>>({})
  const [index, setIndex] = useState(0)
  const [done, setDone] = useState(false)

  const examId = params.get('exam') ?? undefined
  const count = Number(params.get('count') ?? 20)
  const branchesParam = params.get('branches')
  const lessonsParam = params.get('lessons')
  const examsParam = params.get('exams')
  const singleId = params.get('q') ?? undefined

  const questions = useMemo(() => {
    if (kind === 'wrong') {
      if (examId) {
        const result = latestResult(state, examId)
        if (result) {
          const wrongIds = Object.entries(result.perQuestion)
            .filter(([, v]) => v.status === 'wrong')
            .map(([id]) => id)
          return sortForPassages(
            wrongIds.map((id) => getQuestion(id)).filter((q): q is Question => !!q),
          )
        }
      }
      return sortForPassages(unresolvedMistakeQuestions(state))
    }
    if (kind === 'saved') return sortForPassages(favoriteQuestions(state))
    if (kind === 'review') return sortForPassages(dueReviewQuestions(state))
    if (kind === 'single') {
      const q = singleId ? getQuestion(singleId) : undefined
      return q ? [q] : []
    }
    if (kind === 'random') {
      const branchList = branchesParam ? branchesParam.split(',') : []
      const lessonList = lessonsParam ? lessonsParam.split(',') : []
      const examList = examsParam ? examsParam.split(',') : []
      let pool = allQuestions
      if (branchList.length) pool = pool.filter((q) => branchList.includes(q.branch))
      if (lessonList.length) pool = pool.filter((q) => q.lesson && lessonList.includes(q.lesson))
      if (examList.length) pool = pool.filter((q) => examList.includes(q.examId))
      return sortForPassages(shuffle(pool).slice(0, Math.max(1, Math.min(100, count))))
    }
    if (kind === 'exam-wrong' && examId) {
      const result = latestResult(state, examId)
      if (result) {
        const wrongIds = Object.entries(result.perQuestion)
          .filter(([, v]) => v.status === 'wrong')
          .map(([id]) => id)
        return sortForPassages(
          wrongIds.map((id) => getQuestion(id)).filter((q): q is Question => !!q),
        )
      }
      return []
    }
    if (kind === 'exam' && examId) return questionsOfExam(examId)
    return []
  }, [kind, examId, branchesParam, lessonsParam, examsParam, count, singleId, state])

  const answeredCount = Object.keys(answers).length

  if (questions.length === 0) {
    return (
      <div>
        <PageHeader
        mark={<DoodleHandPencil />} icon={<FileWarning size={20} />} title="جلسة مراجعة" />
        <EmptyState
          art={<DoodleHandPencil />}
          icon={<CheckCircle2 size={22} />}
          title="مفيش أسئلة في الجلسة دي"
          body="ممكن تكون خلصت كل أخطائك أو لسه ما حفظتش أسئلة. جرّب بنك الأسئلة أو اختبار عشوائي."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Link to="/bank" className="btn-primary">
                بنك الأسئلة
              </Link>
              <Link to="/random" className="btn-ghost">
                اختبار عشوائي
              </Link>
            </div>
          }
        />
      </div>
    )
  }

  if (done) {
    let correct = 0
    let wrong = 0
    for (const q of questions) {
      const status = evaluate(q, answers[q.id])
      if (status === 'correct') correct += 1
      if (status === 'wrong') wrong += 1
    }
    return (
      <div className="mx-auto max-w-xl py-6">
        <Card className="text-center">
          <div className="celebrate mx-auto mb-2 w-fit">
            <Mascot name="mascot-girl-celebrate" className="anim-fade h-24 w-auto" />
          </div>
          <h1 className="text-lg font-extrabold">خلصت الجلسة</h1>
          <p className="mt-1 text-sm text-muted">
            راجعت {ar(questions.length)} سؤال — {ar(answeredCount)} منهم بإجابة.
          </p>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <div className="rounded-2xl border border-good/30 bg-good/10 p-3">
              <div className="num text-xl font-extrabold text-good">{ar(correct)}</div>
              <div className="text-[10px] font-bold text-muted">صح</div>
            </div>
            <div className="rounded-2xl border border-bad/30 bg-bad/10 p-3">
              <div className="num text-xl font-extrabold text-bad">{ar(wrong)}</div>
              <div className="text-[10px] font-bold text-muted">غلط</div>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button
              onClick={() => {
                setAnswers({})
                setIndex(0)
                setDone(false)
              }}
              className="btn-primary"
            >
              جولة تانية
            </button>
            <button onClick={() => navigate(-1)} className="btn-ghost">
              رجوع
            </button>
          </div>
        </Card>
      </div>
    )
  }

  const title =
    kind === 'review'
      ? 'مراجعة النهارده'
      : kind === 'wrong'
      ? 'مراجعة الأخطاء'
      : kind === 'saved'
        ? 'الأسئلة المحفوظة'
        : kind === 'random'
          ? 'اختبار عشوائي'
          : kind === 'single'
            ? 'سؤال واحد'
            : 'جلسة مراجعة'

  return (
    <SessionView
      heading={title}
      subheading={ar(questions.length) + ' سؤال · تدريب بتصحيح فوري'}
      questions={questions}
      answers={answers}
      index={Math.min(index, questions.length - 1)}
      onIndexChange={setIndex}
      onAnswer={(q, patch) => {
        setAnswers((prev) => {
          const current = prev[q.id] ?? {}
          const next: AnswerState = { ...current, ...patch }
          const wasEmpty = !current.choice && !(current.text && current.text.trim())
          const isFilled = !!next.choice || !!(next.text && next.text.trim())
          if (wasEmpty && isFilled) {
            const correct = q.kind === 'mcq' ? next.choice === q.answerKey : true
            if (q.kind === 'mcq') {
              recordAttempt(q.id, !!correct)
              recordReview(q.id, !!correct)
            }
          }
          return { ...prev, [q.id]: next }
        })
      }}
      mode="practice"
      onSubmit={() => setDone(true)}
      submitLabel="إنهاء الجلسة"
      onExit={() => navigate(-1)}
      exitLabel="خروج"
      footerNote="الجلسة دي للتدريب — مش بتتسجل في سجل النتائج، لكن الإحصائيات والمفضلة بيتحدّثوا."
    />
  )
}
