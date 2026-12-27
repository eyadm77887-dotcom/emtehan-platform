import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AlarmClock, ArrowRight, CheckCircle2, Clock3, Play, RotateCcw, Send } from 'lucide-react'
import { getExam, questionsOfExam } from '../data/content'
import {
  ensureProgress,
  getState,
  markInstructionsSeen,
  resetExam,
  setAnswer,
  setCurrentIndex,
  setElapsed,
  setTimer,
  submitResult,
  useAppState,
} from '../storage/store'
import { buildResult } from '../scoring/score'
import { ar } from '../utils/format'
import { SessionView } from '../components/SessionView'
import { ExamIntro } from '../components/ExamIntro'
import { EmptyState, Modal, Notice } from '../components/ui'
import { DoodleCheck } from '../components/doodles'
import { Mascot } from '../components/Mascot'

export default function ExamRunner() {
  const { examId } = useParams()
  const exam = getExam(examId)
  const state = useAppState()
  const navigate = useNavigate()
  const [restarted, setRestarted] = useState(false)
  const [resumeOpen, setResumeOpen] = useState(false)
  const [resumeFrom, setResumeFrom] = useState(0)
  const [showIntro, setShowIntro] = useState(false)
  const [timeUp, setTimeUp] = useState(false)
  const [elapsed, setLocalElapsed] = useState(0)
  const elapsedRef = useRef(0)
  const initialized = useRef(false)
  const submittedRef = useRef(false)

  const questions = useMemo(() => (exam ? questionsOfExam(exam.id) : []), [exam])
  const progress = exam ? state.progress[exam.id] : undefined
  const submitted = !!progress?.submittedAt && !restarted

  useEffect(() => {
    if (!exam) return
    if (!state.progress[exam.id] && !submitted) ensureProgress(exam.id)
  }, [exam, state.progress, submitted])

  // شاشة التعليمات: أول دخول فقط (أو لو الطالب لسه ما شافهاش)
  useEffect(() => {
    if (!exam || initialized.current) return
    initialized.current = true
    const p = getState().progress[exam.id]
    if (!p) {
      setShowIntro(true)
      return
    }
    if (p.submittedAt) return
    if (!p.instructionsSeen) setShowIntro(true)
    setLocalElapsed(p.elapsedSec)
    elapsedRef.current = p.elapsedSec
    const answered = Object.keys(p.answers ?? {}).length
    if (answered > 0 && p.currentIndex > 0) {
      setResumeFrom(p.currentIndex)
      setResumeOpen(true)
    }
  }, [exam])

  // المؤقت
  useEffect(() => {
    if (!exam || submitted || showIntro) return
    const t = window.setInterval(() => {
      elapsedRef.current += 1
      setLocalElapsed(elapsedRef.current)
    }, 1000)
    return () => window.clearInterval(t)
  }, [exam, submitted, showIntro])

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

  const remainingSec =
    progress?.timerOn && progress.timerEndsAt
      ? Math.max(0, Math.round((progress.timerEndsAt - Date.now()) / 1000))
      : null

  const submit = () => {
    if (!exam || submittedRef.current) return
    submittedRef.current = true
    const latest = getState().progress[exam.id]
    const result = buildResult(exam, questions, latest?.answers ?? {}, elapsedRef.current)
    setElapsed(exam.id, elapsedRef.current)
    submitResult(result)
    navigate('/results/' + exam.id)
  }

  // خلص الوقت: نسأل الطالب يسلّم (إجاباته محفوظة على أي حال)
  useEffect(() => {
    if (remainingSec === 0 && !submitted && !timeUp) setTimeUp(true)
  }, [remainingSec, submitted, timeUp])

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
                submittedRef.current = false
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

  if (showIntro) {
    return (
      <ExamIntro
        exam={exam}
        questions={questions}
        onStart={(timerOn) => {
          const limit = Math.max(300, Math.round(questions.length * 1.1 * 60))
          if (timerOn) setTimer(exam.id, true, limit)
          markInstructionsSeen(exam.id)
          setShowIntro(false)
        }}
      />
    )
  }

  const answeredCount = questions.filter((q) => {
    const a = progress.answers[q.id]
    return q.kind === 'written' ? !!a?.text?.trim() : !!a?.choice
  }).length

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
        remainingSec={remainingSec}
        timerOn={!!progress.timerOn}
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

      <Modal
        open={timeUp}
        onClose={() => setTimeUp(false)}
        title="خلص وقت الامتحان"
        footer={
          <button onClick={submit} className="btn-primary">
            <Send size={15} /> سلّم الامتحان
          </button>
        }
      >
        <div className="flex items-center gap-3">
          <Mascot name="mascot-boy-think" className="h-16 w-auto shrink-0" />
          <div>
            <p className="flex items-center gap-1.5 text-sm font-bold">
              <AlarmClock size={15} className="text-cta" /> الوقت المقترح خلص
            </p>
            <p className="mt-1 text-[12.5px] leading-6 text-muted">
              جاوبت {ar(answeredCount)} من {ar(questions.length)} سؤال، وكل إجاباتك محفوظة. سلّم
              الورقة عشان تشوف نتيجتك.
            </p>
          </div>
        </div>
      </Modal>
    </>
  )
}
