import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, Clock3, Play, RotateCcw } from 'lucide-react'
import { getExam, questionsOfExam } from '../data/content'
import {
  ensureProgress,
  getState,
  resetExam,
  setAnswer,
  setCurrentIndex,
  setElapsed,
  submitResult,
  useAppState,
} from '../storage/store'
import { buildResult } from '../scoring/score'
import { ar } from '../utils/format'
import { SessionView } from '../components/SessionView'
import { EmptyState, Modal, Notice } from '../components/ui'
import { DoodleCheck } from '../components/doodles'

export default function ExamRunner() {
  const { examId } = useParams()
  const exam = getExam(examId)
  const state = useAppState()
  const navigate = useNavigate()
  const [restarted, setRestarted] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [resumeFrom, setResumeFrom] = useState(0)
  const [elapsed, setLocalElapsed] = useState(0)
  const elapsedRef = useRef(0)
  const initialized = useRef(false)

  const questions = useMemo(() => (exam ? questionsOfExam(exam.id) : []), [exam])
  const progress = exam ? state.progress[exam.id] : undefined
  const submitted = !!progress?.submittedAt && !restarted

  useEffect(() => {
    if (!exam) return
    if (!state.progress[exam.id] && !submitted) ensureProgress(exam.id)
  }, [exam, state.progress, submitted])

  useEffect(() => {
    if (!exam || initialized.current) return
    initialized.current = true
    const p = getState().progress[exam.id]
    if (p && !p.submittedAt) {
      setLocalElapsed(p.elapsedSec)
      elapsedRef.current = p.elapsedSec
      const answered = Object.keys(p.answers ?? {}).length
      if (answered > 0 && p.currentIndex > 0) {
        setResumeFrom(p.currentIndex)
        setResumeOpen(true)
      }
    }
  }, [exam])

  // المؤقت
  useEffect(() => {
    if (!exam || submitted) return
    const t = window.setInterval(() => {
      elapsedRef.current += 1
      setLocalElapsed(elapsedRef.current)
    }, 1000)
    return () => window.clearInterval(t)
  }, [exam, submitted])

  // حفظ المؤقت كل ٥ ثوانٍ وعند الخروج
  useEffect(() => {
    if (!exam) return
    const save = () => setElapsed(exam.id, elapsedRef.current)
    const t = window.setInterval(save, 5000)
    window.addEventListener('visibilitychange', save)
    window.addEventListener('beforeunload', save)
    return () => {
      window.clearInterval(t)
      window.removeEventListener('visibilitychange', save)
      window.removeEventListener('beforeunload', save)
      save()
    }
  }, [exam])

  if (!exam) {
    return (
      <EmptyState
          art={<DoodleCheck />}
        icon={<ArrowRight size={22} />}
        title="الامتحان مش موجود"
        body="الرابط ده مش بيوصل لامتحان في المنصة."
        action={
          <Link to="/exams" className="btn-primary">
            كل الامتحانات
          </Link>
        }
      />
    )
  }

  if (submitted) {
    return (
      <div className="mx-auto max-w-2xl space-y-4 py-6">
        <div className="card p-6 text-center">
          <span className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-good/12 text-good ring-1 ring-good/25">
            <CheckCircle2 size={26} />
          </span>
          <h1 className="text-xl font-extrabold">سلّمت {exam.title} خلاص</h1>
          <p className="mt-1 text-sm text-muted">تقدر تشوف نتيجتك وتراجع كل سؤال، أو تعيد الامتحان من الأول.</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <Link to={'/results/' + exam.id} className="btn-primary">
              <CheckCircle2 size={15} /> شوف النتيجة
            </Link>
            <Link to={'/practice/' + exam.id} className="btn-ghost">
              وضع المراجعة
            </Link>
            <button
              onClick={() => {
                resetExam(exam.id)
                setRestarted(true)
                initialized.current = false
                setLocalElapsed(0)
                elapsedRef.current = 0
              }}
              className="btn-ghost"
            >
              <RotateCcw size={15} /> إعادة الامتحان
            </button>
          </div>
        </div>
        <Notice tone="warn" icon={<Clock3 size={15} />}>
          إعادة الامتحان بتمسح إجابات المحاولة الحالية، لكن النتيجة المسجلة في سجل النتائج بتفضل
          زي ما هي.
        </Notice>
      </div>
    )
  }

  if (!progress) return <div className="py-16 text-center text-sm text-muted">بنجهّز الامتحان…</div>

  const submit = () => {
    const latest = getState().progress[exam.id]
    const result = buildResult(exam, questions, latest?.answers ?? {}, elapsedRef.current)
    setElapsed(exam.id, elapsedRef.current)
    submitResult(result)
    navigate('/results/' + exam.id)
  }

  return (
    <>
      <SessionView
        heading={exam.title}
        subheading={'امتحان كامل · ' + ar(questions.length) + ' سؤال'}
        questions={questions}
        answers={progress.answers}
        index={Math.min(progress.currentIndex, questions.length - 1)}
        onIndexChange={(i) => setCurrentIndex(exam.id, i)}
        onAnswer={(q, patch) => {
          const correct =
            q.kind === 'mcq' && patch.choice ? patch.choice === q.answerKey : undefined
          setAnswer(exam.id, q.id, patch, { correct })
        }}
        mode="exam"
        elapsedSec={elapsed}
        onSubmit={submit}
        onExit={() => navigate('/exams')}
        exitLabel="خروج"
        savedAt={progress.updatedAt}
        submitLabel="تسليم"
      />

      <Modal
        open={resumeOpen}
        onClose={() => setResumeOpen(false)}
        title="استكمال الامتحان"
        footer={
          <>
            <button
              onClick={() => {
                setCurrentIndex(exam.id, 0)
                setResumeOpen(false)
              }}
              className="btn-ghost"
            >
              ابدأ من أول سؤال
            </button>
            <button
              onClick={() => {
                setCurrentIndex(exam.id, resumeFrom)
                setResumeOpen(false)
              }}
              className="btn-primary"
            >
              <Play size={15} /> كمّل من سؤال {ar(resumeFrom + 1)}
            </button>
          </>
        }
      >
        <p>
          لقيت تقدم محفوظ في {exam.title} — إجاباتك ومؤقتك محفوظين. تحب تكمّل من سؤال{' '}
          <span className="num font-bold">{ar(resumeFrom + 1)}</span>؟
        </p>
      </Modal>
    </>
  )
}
