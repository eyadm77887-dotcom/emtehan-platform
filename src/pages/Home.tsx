import { Link } from 'react-router-dom'
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  Clock3,
  FileWarning,
  Flame,
  Play,
  Sparkles,
  Target,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import { exams, META, SCORED_QUESTIONS, WRITTEN_QUESTIONS } from '../data/content'
import {
  attemptsOf,
  examProgressStats,
  examStatus,
  lastAttempt,
  overview,
  resultPct,
  unresolvedMistakeGroups,
} from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar, formatDate, frac, pct } from '../utils/format'
import { Bar, Card, ProgressLine, Ratio, SectionTitle } from '../components/ui'
import { ContactLink } from '../components/ContactLink'
import { DoodleStack } from '../components/doodles'
import { Mascot, TipStrip } from '../components/Mascot'
import { Sticker } from '../components/Sticker'

/** بلاطة صغيرة في صف الإحصائيات — رقم واحد وسطر واحد */
function MiniStat({
  label,
  value,
  hint,
  to,
}: {
  label: string
  value: string
  hint?: string
  to: string
}) {
  return (
    <Link
      to={to}
      className="card group flex flex-col justify-between !p-3 transition duration-200 hover:-translate-y-0.5"
    >
      <span className="kicker leading-4">{label}</span>
      <span className="num mt-1.5 text-[17px] font-extrabold leading-none">{value}</span>
      {hint ? <span className="mt-1 text-[10px] leading-4 text-muted">{hint}</span> : null}
    </Link>
  )
}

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

  const last = lastAttempt(state)
  const before = last ? attemptsOf(state, last.examId).filter((h) => h.id !== last.id)[0] : undefined
  const delta = last && before ? resultPct(last) - resultPct(before) : null
  const bestPct = last ? Math.max(...attemptsOf(state, last.examId).map(resultPct)) : 0

  const groups = unresolvedMistakeGroups(state)
  const openMistakes = groups.reduce((sum, g) => sum + g.questions.length, 0)
  const topGroup = groups[0]

  return (
    <div className="mx-auto w-full max-w-[900px] space-y-4 sm:space-y-5">
      {/* رأس مختصر: التاريخ والصف، والشخصية بتسلّم من غير ما تاخد سطر لوحدها */}
      <header className="flex items-start justify-between gap-3 border-b-2 border-ink/65 pb-3">
        <div className="min-w-0">
          <p className="kicker">{formatDate(Date.now())}</p>
          <h1 className="t-page mt-0.5">أهلًا بيك في إتقان</h1>
          <p className="t-meta mt-1">
            {META.grade} · الترم الأول · {ar(SCORED_QUESTIONS)} سؤال + {ar(WRITTEN_QUESTIONS)} تعبير
          </p>
        </div>
        <Mascot name="mascot-girl-wave" className="h-16 w-auto shrink-0 sm:h-20" />
      </header>

      {/* الورقة الحالية: الرقم والزرار في أول شاشة */}
      <section className="card-lead fold-corner p-4 sm:p-6">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start lg:gap-6">
        <div className="min-w-0">
          <div className="flex items-start gap-3">
          <div className="grid h-12 w-12 shrink-0 place-items-center rounded-[3px] border-2 border-ink/70 bg-surface2 text-ink shadow-[2px_2px_0_0_rgb(var(--c-line))] sm:h-14 sm:w-14">
            <span className="num text-[24px] font-bold leading-none sm:text-[28px]">
              {ar(target.number)}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="kicker">امتحان رقم {ar(target.number)}</span>
              <span className="chip !py-0.5">
                <Sparkles size={11} /> {targetStats.answered > 0 ? 'كمّل آخر امتحان' : 'ابدأ من هنا'}
              </span>
            </div>
            <h2 className="book-title mt-1 text-[22px] font-bold leading-[1.3] sm:text-[27px]">
              {target.title}
            </h2>
            <p className="t-meta mt-1 leading-5">
              {ar(targetStats.total)} سؤال محسوب · {ar(targetStats.writtenTotal)} تعبير اختياري · ≈{' '}
              {ar(minutes)} دقيقة
              {targetStats.answered > 0
                ? ' · وقفت عند سؤال ' +
                  ar(Math.min((state.progress[target.id]?.currentIndex ?? 0) + 1, targetStats.total))
                : ''}
            </p>
          </div>
          <Sticker name="paperPen" className="hidden h-12 w-auto shrink-0 sm:block" />
          </div>

        <div className="mt-3">
          <ProgressLine
            label="التقدم الكلي"
            value={ov.completionPct}
            empty={noneStarted}
            caption={
              noneStarted ? (
                <span>أول امتحان بيحرّك الشريط</span>
              ) : (
                <span className="flex flex-wrap items-center gap-x-1">
                  <span>خلّصت</span> <Ratio a={targetStats.answered} b={targetStats.total} />
                  <span>في الامتحان ده ·</span>
                  <Ratio a={ov.completedExams} b={ov.totalExams} />
                  <span>امتحان مكتمل</span>
                </span>
              )
            }
          />
        </div>

        </div>

        <div className="mt-3 flex flex-col gap-2 sm:flex-row lg:mt-0 lg:flex-col">
          <Link to={firstExam} className="btn-primary btn-xl w-full sm:flex-1">
            <Play size={17} /> {targetStats.answered > 0 ? 'كمّل من حيث وقفت' : 'ابدأ الامتحان'}
          </Link>
          <Link to={'/practice/' + target.id} className="btn-ghost w-full !py-3 sm:w-auto sm:px-5">
            وضع المراجعة
          </Link>
        </div>
        </div>
      </section>

      {/* صف إحصائيات مضغوط: أربع بلاطات صغيرة */}
      <div className="stagger grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <MiniStat
          label="نسبة الإنجاز"
          value={noneStarted ? 'لسه' : pct(ov.completionPct)}
          hint={noneStarted ? 'من أول امتحان' : ar(ov.answeredQuestions) + ' من ' + ar(ov.totalQuestions)}
          to="/progress"
        />
        <MiniStat
          label="دقة الإجابات"
          value={noAnswers ? 'لسه' : pct(ov.accuracy)}
          hint={noAnswers ? 'بعد أول إجابة' : ar(ov.correctAnswers) + ' صح · ' + ar(ov.wrongAnswers) + ' غلط'}
          to="/progress"
        />
        <MiniStat
          label="آخر درجة"
          value={last ? frac(last.correct, last.mcqTotal) : 'مفيش'}
          hint={last ? last.examTitle : 'سلّم امتحان يظهر هنا'}
          to={last ? '/results/' + last.examId : firstExam}
        />
        <MiniStat
          label="محتاج مراجعة"
          value={openMistakes ? ar(openMistakes) + ' سؤال' : 'نضيف'}
          hint={openMistakes ? ar(groups.length) + ' درس' : 'مفيش أخطاء مفتوحة'}
          to={openMistakes ? '/mistakes' : '/saved'}
        />
      </div>

      {/* متابعة ذكية لآخر امتحان */}
      {last ? (
        <section className="card-navy p-4 sm:p-5" data-followup>
          <div className="flex items-center justify-between gap-2">
            <span className="kicker flex items-center gap-1.5">
              <Clock3 size={12} /> آخر ورقة سلّمتها
            </span>
            <span className="stamp text-[10px] opacity-80">متابعة</span>
          </div>
          <div className="mt-1.5 flex items-end justify-between gap-3 lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div className="min-w-0">
              <h2 className="book-title truncate text-[17px] font-bold leading-7">{last.examTitle}</h2>
              <p className="t-meta mt-0.5">
                صح {ar(last.correct)} · غلط {ar(last.wrong)} · متروك {ar(last.blank)}
              </p>
            </div>
            <div className="hidden shrink-0 text-center sm:block">
              <div className="kicker">محاولات</div>
              <div className="num mt-1 text-[15px] font-extrabold leading-none">
                {ar(attemptsOf(state, last.examId).length)}
              </div>
              <div className="t-meta mt-1">
                أفضل {pct(bestPct)}
              </div>
            </div>
            <div className="shrink-0 text-left">
              <div className="num text-[26px] font-extrabold leading-none">{pct(resultPct(last))}</div>
              {delta !== null ? (
                <div
                  className="mt-1 flex items-center justify-end gap-1 text-[10px] font-bold"
                  style={{ color: delta >= 0 ? 'rgb(130 178 148)' : 'rgb(214 112 96)' }}
                >
                  {delta >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                  {pct(Math.abs(delta))} عن اللي قبله
                </div>
              ) : null}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Link to={'/results/' + last.examId} className="btn-primary !py-2 !text-[12px]">
              راجع الورقة سؤال بسؤال
            </Link>
            <Link
              to={'/exam/' + last.examId}
              className="text-[11.5px] font-bold text-[rgb(var(--c-surface)/0.9)] underline decoration-[rgb(var(--c-surface)/0.4)] underline-offset-4 hover:text-[rgb(var(--c-surface))]"
            >
              حاول تاني
            </Link>
          </div>
        </section>
      ) : (
        <section className="note-sheet p-4 pr-7 sm:p-5" data-followup>
          <span className="kicker flex items-center gap-1.5">
            <CheckCircle2 size={12} /> أول ورقة
          </span>
          <h2 className="t-section mt-1">ورقتك لسه فاضية، وده أحسن وقت تبدأ</h2>
          <p className="t-meta mt-1 max-w-md">
            خمس امتحانات من الكتاب، كل سؤال بيجي مع قطعة وأربع اختيارات. سلّم أول امتحان وتشوف
            درجتك وتحليلها هنا.
          </p>
          <Link to={firstExam} className="btn-primary mt-3 !py-2 !text-[12px]">
            <Play size={14} /> ابدأ الامتحان الأول
          </Link>
        </section>
      )}

      {/* توصية مراجعة مبنية على أخطائه */}
      {openMistakes > 0 && topGroup ? (
        <section className="note-sheet p-4 pr-7 sm:p-5" data-review-nudge>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <span className="kicker flex items-center gap-1.5 text-warn">
                <FileWarning size={12} /> توصية المراجعة
              </span>
              <h2 className="t-section mt-1">
                {ar(openMistakes)} سؤال غلط في {ar(groups.length)} درس
              </h2>
              <p className="t-meta mt-1">
                الأكثر تكرارًا: <span className="font-bold text-ink">{topGroup.lesson}</span> (
                {ar(topGroup.questions.length)} سؤال)
              </p>
            </div>
            <Sticker name="paperQuestions" className="h-12 w-auto shrink-0" />
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {groups.slice(0, 3).map((g) => (
              <span key={g.key} className="chip !bg-surface/80">
                {g.lesson} <span className="num opacity-70">{ar(g.questions.length)}</span>
              </span>
            ))}
            {groups.length > 3 ? (
              <span className="chip !bg-surface/80">+{ar(groups.length - 3)}</span>
            ) : null}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link to="/mistakes" className="btn-primary !py-2 !text-[12px]">
              راجع الأخطاء
            </Link>
            <Link to="/drill/wrong" className="btn-ghost !py-2 !text-[12px]">
              اختبار من أخطائي
            </Link>
          </div>
        </section>
      ) : null}

      {/* الهدف اليومي والسلسلة — سطر واحد */}
      <div className="grid grid-cols-2 gap-2.5">
        <Card className="!p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="kicker flex items-center gap-1">
              <Target size={11} className="text-cta" /> هدف النهارده
            </span>
            <span className="num text-[13px] font-extrabold text-cta">
              {ov.goalPct >= 100 ? ar(ov.todayAnswered) : frac(ov.todayAnswered, ov.goal)}
            </span>
          </div>
          <div className="mt-2">
            <Bar value={ov.goalPct} height="h-1.5" tone="cta" />
          </div>
          <p className="t-meta mt-1.5">
            {ov.goalPct >= 100
              ? 'خلصت هدف النهارده'
              : 'فاضل ' + ar(Math.max(0, ov.goal - ov.todayAnswered)) + ' سؤال'}
          </p>
        </Card>
        <Card className="!p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="kicker flex items-center gap-1">
              <Flame size={11} className="text-warn" /> سلسلة المراجعة
            </span>
            <span className="num text-[13px] font-extrabold">
              {ar(ov.streak)} <span className="text-[10px] font-bold text-muted">يوم</span>
            </span>
          </div>
          <div className="mt-2 flex items-center gap-1">
            {[6, 5, 4, 3, 2, 1, 0].map((offset) => {
              const key = new Date()
              key.setDate(key.getDate() - offset)
              const k =
                key.getFullYear() +
                '-' +
                String(key.getMonth() + 1).padStart(2, '0') +
                '-' +
                String(key.getDate()).padStart(2, '0')
              const on = (state.daily[k]?.answered ?? 0) > 0
              return (
                <span
                  key={k}
                  className="h-1.5 flex-1 rounded-full"
                  style={{ background: on ? 'rgb(var(--c-warn))' : 'rgb(var(--c-line))' }}
                />
              )
            })}
          </div>
          <p className="t-meta mt-1.5">
            {ov.streak > 0 ? 'كمّل النهارده كمان' : 'أي سؤال النهارده يفتحها'}
          </p>
        </Card>
      </div>

      <TipStrip who="tip-girl-check" />

      {/* فهرس الامتحانات — شكل فهرس كتاب مش كروت مكررة */}
      <div>
        <SectionTitle
          title="فهرس الامتحانات"
          mark={<DoodleStack />}
          hint={ar(exams.length) + ' امتحانات · ' + ar(SCORED_QUESTIONS) + ' سؤال محسوب'}
          action={
            <Link
              to="/exams"
              className="flex items-center gap-1 text-[11.5px] font-bold text-cta hover:underline"
            >
              كل الامتحانات <ArrowLeft size={13} />
            </Link>
          }
        />
        <div className="card overflow-hidden p-0">
          {exams.map((exam) => {
            const s = examProgressStats(exam, state)
            const st = examStatus(state, exam.id)
            const to = st === 'submitted' ? '/results/' + exam.id : '/exam/' + exam.id
            const statusText =
              st === 'submitted'
                ? 'تم التسليم · آخر درجة ' + frac(s.lastResult!.correct, s.lastResult!.mcqTotal)
                : st === 'active'
                  ? 'قيد الحل · ' + frac(s.answered, s.total) + ' سؤال'
                  : 'لسه ما اتبدأش · ' + ar(s.total) + ' سؤال محسوب'
            return (
              <Link
                key={exam.id}
                to={to}
                className="flex items-center gap-3 border-b border-line/70 px-3.5 py-2.5 transition last:border-b-0 hover:bg-surface2/60"
              >
                <span className="index-num shrink-0">{ar(exam.number)}</span>
                <span className="min-w-0 flex-1">
                  <span className="book-title block truncate text-[15px] font-bold leading-6">
                    {exam.title}
                  </span>
                  <span className="t-meta block truncate">{statusText}</span>
                </span>
                {st === 'submitted' ? (
                  <span className="stamp-mark shrink-0 !px-2 !text-[10px]">تم الحل</span>
                ) : null}
                <ChevronLeft size={16} className="shrink-0 text-muted" />
              </Link>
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
