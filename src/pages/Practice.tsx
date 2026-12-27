import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Repeat } from 'lucide-react'
import { getExam, questionsOfExam } from '../data/content'
import { setAnswer, setCurrentIndex, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { SessionView } from '../components/SessionView'
import { EmptyState } from '../components/ui'
import { DoodleBook, DoodlePlane } from '../components/doodles'

export default function Practice() {
  const { examId } = useParams()
  const exam = getExam(examId)
  const state = useAppState()
  const navigate = useNavigate()
  const key = exam ? 'practice:' + exam.id : ''
  const questions = useMemo(() => (exam ? questionsOfExam(exam.id) : []), [exam])
  const progress = exam ? state.progress[key] : undefined

  if (!exam) {
    return (
      <EmptyState
          art={<DoodleBook />}
        icon={<ArrowRight size={22} />}
        title="الامتحان مش موجود"
        body="اختار امتحان من القائمة."
        action={
          <Link to="/exams" className="btn-primary">
            كل الامتحانات
          </Link>
        }
      />
    )
  }

  return (
    <SessionView
      heading={'مراجعة · ' + exam.title}
      subheading={'تصحيح فوري بعد كل إجابة · ' + ar(questions.length) + ' سؤال'}
      questions={questions}
      answers={progress?.answers ?? {}}
      index={Math.min(progress?.currentIndex ?? 0, questions.length - 1)}
      onIndexChange={(i) => setCurrentIndex(key, i)}
      onAnswer={(q, patch) => {
        const correct =
          q.kind === 'mcq' && patch.choice ? patch.choice === q.answerKey : undefined
        setAnswer(key, q.id, patch, { correct })
      }}
      mode="practice"
      onExit={() => navigate('/review')}
      exitLabel="خروج"
      savedAt={progress?.updatedAt}
      footerNote="وضع المراجعة: بتشوف صح/غلط فورًا بعد ما تختار، والإجابة النموذجية للمقالي بعد ما تكتب."
    />
  )
}
