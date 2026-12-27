import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  BookOpenCheck,
  CheckCircle2,
  Flame,
  ListChecks,
  Play,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react'
import { exams, META, SCORED_QUESTIONS, WRITTEN_QUESTIONS } from '../data/content'
import { examProgressStats, overview } from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar, formatDate, frac, pct } from '../utils/format'
import { Bar, Card, ProgressLine, Ratio, SectionTitle, StatTile } from '../components/ui'
import { ContactLink } from '../components/ContactLink'
import { DoodleStack } from '../components/doodles'
import { MascotHello, TipStrip } from '../components/Mascot'
import { ExamCard } from '../components/ExamCard'
import { Sticker } from '../components/Sticker'

export default function Home() {
  const state = useAppState()
  const ov = overview(state)

  const started = exams
    .map((exam) => ({ exam, progress: state.progress[exam.id] }))
    .filter((x) => x.progress && Object.keys(x.progress.answers ?? {}).length > 0)
    .sort((a, b) => (b.progress!.updatedAt ?? 0) - (a.progress!.updatedAt ?? 0))

  const target = started[0]?.exam ?? exams[0]
  const targetStats = examProgressStats(target, state)
  const minutes = Math.round((targetStats.total + targetStats.writtenTotal) * 1.1)

  const noneStarted = ov.answeredQuestions === 0
  const noAnswers = ov.correctAnswers + ov.wrongAnswers === 0
  const firstExam = '/exam/' + target.id

  return (
    <div className="space-y-6 sm:space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="kicker">{formatDate(Date.now())}</p>
          <h1 className="t-page mt-1">أهلًا بك في إتقان</h1>
          <p className="t-meta mt-1.5">
            {META.grade} · {META.term} · {ar(SCORED_QUESTIONS)} سؤال محسوب +{' '}
            {ar(WRITTEN_QUESTIONS)} تعبير اختياري في {ar(exams.length)} امتحانات
          </p>
        </div>
        <Link to="/plan" className="btn-ghost !py-2 !text-[12px]">
          <Target size={15} /> خطة النهارده
        </Link>
      </div>

      {/* حبر بيسلّم */}
      <div className="-mt-1">
        <MascotHello />
      </div>

      {/* الامتحان الحالي — الرقم والزرار هو نقطة التركيز */}
      <section className="card-lead p-5 sm:p-7">
        <div className="grid gap-5 lg:grid-cols-[1fr_9rem_20rem] lg:items-center lg:gap-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
              <span className="chip">
                <Sparkles size={12} /> {targetStats.answered > 0 ? 'كمّل آخر امتحان' : 'ابدأ من هنا'}
              </span>
              <span className="t-meta">
                {META.grade} · {META.term}
              </span>
              <Sticker name="paperPen" className="ml-auto h-11 w-auto shrink-0 lg:hidden" />
            </div>

            <div className="mt-3.5 flex items-start gap-3.5">
              <div className="grid h-[58px] w-[58px] shrink-0 place-items-center rounded-[3px] bg-cta text-cta-ink shadow-[2px_2px_0_0_rgb(var(--c-line))] sm:h-16 sm:w-16">
                <span className="num text-[28px] font-bold leading-none sm:text-[34px]">
                  {ar(target.number)}
                </span>
              </div>
              <div className="min-w-0">
                <h2 className="book-title mt-0.5 text-[26px] font-bold leading-[1.25] sm:text-[31px]">
                  {target.title}
                </h2>
                <p className="t-meta mt-1.5 flex flex-wrap items-center gap-x-1.5">
                  <span>{ar(targetStats.total)} سؤال محسوب</span>
                  <span>·</span>
                  <span>{ar(targetStats.writtenTotal)} تعبير اختياري</span>
                  <span>·</span>
                  <span>≈ {ar(minutes)} دقيقة</span>
                  {targetStats.answered > 0 ? (
                    <>
                      <span>·</span>
                      <span>
                        وقفت عند سؤال{' '}
                        {ar(Math.min((state.progress[target.id]?.currentIndex ?? 0) + 1, targetStats.total))}
                      </span>
                    </>
                  ) : null}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <ProgressLine
                label="التقدم الكلي"
                value={ov.completionPct}
                empty={noneStarted}
                caption={
                  noneStarted ? (
                    <span>
                      أول امتحان بيحرّك الشريط —{' '}
                      <Link to={firstExam} className="font-bold text-ink hover:text-cta hover:underline">
                        ابدأ أول امتحان
                      </Link>
                    </span>
                  ) : (
                    <span>
                      <span>خلّصت</span> <Ratio a={targetStats.answered} b={targetStats.total} />{' '}
                      <span>سؤال محسوب في الامتحان ده</span>
                      <span> · </span>
                      <Ratio a={ov.completedExams} b={ov.totalExams} /> <span>امتحان مكتمل</span>
                    </span>
                  )
                }
              />
            </div>
          </div>

          <div className="hidden items-center justify-center lg:flex">
            <div className="relative grid place-items-center">
              <span className="ruled absolute inset-x-[-8px] inset-y-2 opacity-45" aria-hidden="true" />
              <Sticker name="paperPen" className="relative h-32 w-auto drop-shadow-[0_1px_0_rgba(0,0,0,0.03)]" />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <Link to={firstExam} className="btn-primary btn-xl w-full">
              <Play size={18} /> {targetStats.answered > 0 ? 'كمّل من حيث وقفت' : 'ابدأ الامتحان'}
            </Link>
            <Link to={'/practice/' + target.id} className="btn-ghost w-full !py-3">
              <BookOpenCheck size={15} /> وضع المراجعة
            </Link>
          </div>
        </div>
      </section>

      {/* الإحصائيات */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile
          icon={<TrendingUp size={16} />}
          label="نسبة التقدم"
          empty={noneStarted}
          value={noneStarted ? 'لسه ما بدأتش' : pct(ov.completionPct)}
          hint={noneStarted ? 'أول امتحان يفتح لك الأرقام' : ar(ov.answeredQuestions) + ' سؤال من ' + ar(ov.totalQuestions)}
          action={noneStarted ? { to: firstExam, label: 'ابدأ أول امتحان' } : { to: '/progress', label: 'شوف تقدمك' }}
        />
        <StatTile
          icon={<CheckCircle2 size={16} />}
          label="امتحانات مكتملة"
          tone="good"
          empty={ov.completedExams === 0}
          value={ov.completedExams === 0 ? 'مفيش امتحان خلص' : frac(ov.completedExams, ov.totalExams)}
          hint={ov.completedExams > 0 ? 'عاش يا بطل' : 'صحّح امتحان واحد ويظهر هنا'}
          action={ov.completedExams === 0 ? { to: firstExam, label: 'ابدأ أول امتحان' } : undefined}
        />
        <StatTile
          icon={<ListChecks size={16} />}
          label="أسئلة تمت الإجابة"
          tone="sky"
          empty={noneStarted}
          value={noneStarted ? 'مستني أول إجابة' : ar(ov.answeredQuestions)}
          hint={noneStarted ? 'من ' + ar(ov.totalQuestions) + ' سؤال في المنهج' : 'الباقي ' + ar(ov.totalQuestions - ov.answeredQuestions)}
          action={noneStarted ? { to: '/random', label: 'جرّب سؤال عشوائي' } : undefined}
        />
        <StatTile
          icon={<BarChart3 size={16} />}
          label="دقة الإجابات"
          empty={noAnswers}
          value={noAnswers ? 'بتظهر بعد أول إجابة' : pct(ov.accuracy)}
          hint={noAnswers ? 'بتتحسب من إجاباتك المصحّحة' : ar(ov.correctAnswers) + ' صح · ' + ar(ov.wrongAnswers) + ' غلط'}
          action={noAnswers ? { to: '/random', label: 'جرّب ٥ أسئلة' } : undefined}
        />
      </div>

      <TipStrip who="tip-girl-check" />

      {/* ستريك + هدف */}
      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <Card className="flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Flame size={14} className="text-warn" />
              <span className="kicker">سلسلة المراجعة</span>
            </div>
            <div className="num mt-2 text-[28px] font-extrabold leading-none">
              {ar(ov.streak)} <span className="text-sm font-bold text-muted">يوم متتالي</span>
            </div>
            <p className="t-meta mt-2">
              {ov.streak > 0
                ? 'كمّل النهارده كمان علشان السلسلة تكبر'
                : 'ابدأ سلسلة جديدة — أي سؤال النهارده يفتحها'}
            </p>
          </div>
          <div className="grid h-14 w-14 shrink-0 place-items-center rounded-[3px] border border-warn/30 bg-warn/10 text-warn">
            <Flame size={26} />
          </div>
        </Card>

        <Card>
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="kicker flex items-center gap-1.5">
                <Target size={13} className="text-cta" /> الهدف اليومي
              </span>
              <div className="num mt-2 text-[28px] font-extrabold leading-none">
                {ov.goalPct >= 100 ? ar(ov.todayAnswered) : frac(ov.todayAnswered, ov.goal)}{' '}
                <span className="text-sm font-bold text-muted">سؤال النهارده</span>
              </div>
            </div>
            <Link to="/plan" className="tile-action mt-0.5">
              عدّل الخطة <ArrowLeft size={12} />
            </Link>
          </div>
          <div className="mt-3">
            <Bar value={ov.goalPct} height="h-2" />
          </div>
          <p className="t-meta mt-2">
            {ov.goalPct >= 100
              ? 'خلصت هدف النهارده (' + ar(ov.goal) + ' سؤال) — أي سؤال زيادة بيحسب لك'
              : 'فاضل ' + ar(Math.max(0, ov.goal - ov.todayAnswered)) + ' سؤال على الهدف'}
          </p>
        </Card>
      </div>

      {/* كروت الامتحانات */}
      <div>
        <SectionTitle
          title="الامتحانات"
          mark={<DoodleStack />}
          hint={'خمسة امتحانات · ' + ar(SCORED_QUESTIONS) + ' سؤال محسوب + ' + ar(WRITTEN_QUESTIONS) + ' تعبير اختياري'}
          action={
            <Link to="/exams" className="flex items-center gap-1 text-[11.5px] font-bold text-cta hover:underline">
              كل الامتحانات <ArrowLeft size={13} />
            </Link>
          }
        />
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
      </div>

      <p className="flex flex-wrap items-center justify-center gap-2 pb-1">
        <span className="sign text-[15px] text-ink">إياد محمد</span>
        <span className="mx-1 text-[11px] text-muted">—</span>
        <span className="stamp text-[11px] text-muted">صاحب المنصة</span>
        <ContactLink />
      </p>
      <p className="pb-2 text-center text-[10px] leading-5 text-muted">
        المحتوى منقول حرفيًا من كتاب الامتحان {META.year} — {ar(META.source_pages)} صفحة. الأخطاء
        المطبعية في الكتاب متسجلة في «ملاحظات على الكتاب» ومش متعدّلة.
      </p>
    </div>
  )
}
