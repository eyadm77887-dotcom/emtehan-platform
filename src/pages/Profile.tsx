import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  CheckCircle2,
  Clock3,
  Flame,
  Pencil,
  Target,
  UserRound,
} from 'lucide-react'
import { exams } from '../data/content'
import { examProgressStats, overview } from '../analytics/stats'
import { setProfileName, useAppState } from '../storage/store'
import { ar, formatDateTime, formatDuration, frac, pct } from '../utils/format'
import { Bar, Card, EmptyState, PageHeader, Ring, StatTile } from '../components/ui'
import { DoodleCoffee } from '../components/doodles'
import { Sticker } from '../components/Sticker'

export default function Profile() {
  const state = useAppState()
  const ov = overview(state)
  const saved = state.profileName ?? ''
  const [name, setName] = useState(saved)
  const [flash, setFlash] = useState(false)

  useEffect(() => {
    setName(saved)
  }, [saved])

  const examRows = exams.map((exam) => ({ exam, stats: examProgressStats(exam, state) }))
  const finished = [...state.history].sort((a, b) => b.submittedAt - a.submittedAt).slice(0, 6)
  const trimmed = name.trim()
  const initial = trimmed ? [...trimmed][0] : ''

  return (
    <div className="space-y-6">
      <PageHeader
        mark={<DoodleCoffee />}
        icon={<UserRound size={20} />}
        title="ملفي"
        subtitle="كل الأرقام هنا محسوبة من نشاطك الحقيقي على المنصة"
      />

      {/* بطاقة الهوية — الاسم بيختاره صاحب الاستخدام */}
      <Card>
        <div className="flex flex-wrap items-center gap-4">
          <div className="grid h-16 w-16 shrink-0 place-items-center rounded-[4px] border border-ink/25 bg-ink text-[26px] font-bold leading-none text-surface">
            {initial ? (
              <span className="book-title">{initial}</span>
            ) : (
              <UserRound size={26} className="text-surface/80" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="text-xl font-extrabold tracking-tight sm:text-[22px]">
              {trimmed || 'طالب المنصة'}
            </h2>
            <p className="mt-1 text-[11px] font-semibold text-muted">
              اللغة العربية · الصف الأول الثانوي · الفصل الدراسي الأول ٢٠٢٧
            </p>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-bold text-muted">
            <Flame size={14} className="text-warn" />
            {ar(ov.streak)} يوم متتالي
          </div>
          <Sticker name="notebook" className="order-last hidden h-16 w-auto shrink-0 sm:block" />
        </div>

        <div className="mt-4 border-t border-line/60 pt-4">
          <label htmlFor="profile-name" className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-muted">
            <Pencil size={12} /> اسمك (اختياري)
            {flash ? <span className="text-good">اتحفظ</span> : null}
          </label>
          <input
            id="profile-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            onBlur={() => {
              setProfileName(name.trim())
              setFlash(true)
              window.setTimeout(() => setFlash(false), 2000)
            }}
            placeholder="اكتب اسمك هنا لو حبيت"
            maxLength={40}
            className="w-full max-w-sm rounded-[3px] border border-line bg-surface px-3 py-2 text-sm font-semibold text-ink outline-none transition placeholder:font-normal placeholder:text-muted/70 focus:border-accent"
          />
          <p className="mt-1.5 text-[10px] font-medium text-muted">
            الاسم بيتحفظ على جهازك بس، وبيظهر هنا وفي أعلى الصفحة لو حبيت.
          </p>
        </div>
      </Card>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          icon={<Target size={17} />}
          label="التقدم في المنهج"
          value={pct(ov.completionPct)}
          hint={frac(ov.answeredQuestions, ov.totalQuestions) + ' سؤال'}
        />
        <StatTile
          icon={<BarChart3 size={17} />}
          label="دقة الإجابات"
          value={ov.correctAnswers + ov.wrongAnswers > 0 ? pct(ov.accuracy) : 'بتظهر بعد أول إجابة'}
          empty={ov.correctAnswers + ov.wrongAnswers === 0}
          hint={
            ov.correctAnswers + ov.wrongAnswers > 0
              ? ar(ov.correctAnswers) + ' صح · ' + ar(ov.wrongAnswers) + ' غلط'
              : 'لسه مفيش إجابات مصحّحة'
          }
          tone="good"
        />
        <StatTile
          icon={<CheckCircle2 size={17} />}
          label="امتحانات مكتملة"
          value={frac(ov.completedExams, ov.totalExams)}
          hint={state.history.length ? ar(state.history.length) + ' محاولة مسلّمة' : 'لسه ما سلّمتش امتحان'}
          tone="violet"
        />
        <StatTile
          icon={<Clock3 size={17} />}
          label="النهارده"
          value={frac(ov.todayAnswered, ov.goal)}
          hint={'هدفك اليومي ' + ar(ov.goal) + ' سؤال'}
          tone="warn"
        />
      </div>

      {/* التقدم في كل امتحان */}
      <Card>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h3 className="t-section">تقدمك في المنهج</h3>
          <Link to="/progress" className="text-[11px] font-bold text-accent hover:underline">
            تفاصيل أكتر
          </Link>
        </div>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center justify-center sm:w-40">
            <Ring value={ov.completionPct} label={pct(ov.completionPct)} sub="من المنهج" size={112} />
          </div>
          <div className="flex-1 space-y-3">
            {examRows.map(({ exam, stats }) => (
              <div key={exam.id}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="book-title text-[13px] font-bold">{exam.title}</span>
                  <span className="num text-[11px] font-bold text-muted">
                    {frac(stats.answered, stats.total)} سؤال
                  </span>
                </div>
                <Bar value={stats.completionPct} />
              </div>
            ))}
          </div>
        </div>
      </Card>

      {/* سجل الامتحانات */}
      <Card>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h3 className="t-section">آخر الامتحانات المسلّمة</h3>
          <Link to="/results" className="text-[11px] font-bold text-accent hover:underline">
            سجل النتائج كامل
          </Link>
        </div>
        {finished.length === 0 ? (
          <EmptyState
          art={<DoodleCoffee />}
            icon={<BookOpen size={22} />}
            title="لسه ما سلّمتش امتحان"
            body="أول ما تسلّم امتحان، درجتك وتاريخك هيظهروا هنا."
            action={
              <Link to="/exams" className="btn-primary">
                ابدأ امتحان
              </Link>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {finished.map((h) => {
              const ratio = h.mcqTotal ? (h.correct / h.mcqTotal) * 100 : 0
              return (
                <Link
                  key={h.id}
                  to={'/results/' + h.examId}
                  className="flex flex-wrap items-center gap-3 rounded-[3px] border border-line/70 bg-surface2/40 px-3 py-2.5 transition hover:border-accent/40"
                >
                  <span className="book-title min-w-[6rem] flex-1 text-[13px] font-bold">{h.examTitle}</span>
                  <span className="num text-[12px] font-extrabold text-accent">{pct(ratio)}</span>
                  <span className="num text-[11px] font-bold text-muted">{frac(h.correct, h.mcqTotal)}</span>
                  <span className="text-[10px] font-semibold text-muted">{formatDateTime(h.submittedAt)}</span>
                  <span className="num flex items-center gap-1 text-[10px] font-bold text-muted">
                    <Clock3 size={11} /> {formatDuration(h.elapsedSec)}
                  </span>
                  <ArrowLeft size={14} className="text-muted" />
                </Link>
              )
            })}
          </div>
        )}
      </Card>
    </div>
  )
}
