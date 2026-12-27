import { Link } from 'react-router-dom'
import { Bookmark, CalendarClock, CheckCircle2, FileWarning, LayoutGrid, Repeat, Sparkles, Target } from 'lucide-react'
import { exams } from '../data/content'
import {
  favoriteQuestions,
  masteredQuestions,
  reviewSummary,
  unresolvedMistakeGroups,
  unresolvedMistakeQuestions,
} from '../analytics/stats'
import { useAppState } from '../storage/store'
import { ar, frac } from '../utils/format'
import { Card, PageHeader } from '../components/ui'
import { DoodleBook } from '../components/doodles'
import { Sticker } from '../components/Sticker'
import { TipStrip } from '../components/Mascot'

export default function ReviewHub() {
  const state = useAppState()
  const mistakes = unresolvedMistakeQuestions(state)
  const saved = favoriteQuestions(state)
  const groups = unresolvedMistakeGroups(state)
  const review = reviewSummary(state)
  const mastered = masteredQuestions(state)

  return (
    <div>
      <PageHeader
        mark={<DoodleBook />}
        icon={<Repeat size={20} />}
        title="وضع المراجعة"
        subtitle="تصحيح فوري بعد كل إجابة، شرح لو موجود، وإعادة السؤال — من غير ما تشوف الإجابة قبل ما تحاول"
      />
      <div className="mb-4 flex justify-start">
        <Sticker name="refresh" className="h-16 w-auto sm:h-20" />
      </div>

      <div className="mb-4">
        <TipStrip who="tip-boy-check" />
      </div>

      {/* خطة المراجعة المتباعدة */}
      <section className="card-navy mb-4 p-4 sm:p-5" data-spaced>
        <div className="flex items-center justify-between gap-2">
          <span className="kicker flex items-center gap-1.5">
            <CalendarClock size={12} /> المراجعة المتباعدة
          </span>
          <span className="stamp text-[10px] opacity-80">
            {review.tracked > 0 ? ar(review.tracked) + ' سؤال متتبَّع' : 'لسه ما بدأتش'}
          </span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          {[
            { label: 'مستحق النهارده', value: review.due },
            { label: 'بتتعلمها', value: review.learning },
            { label: 'أتقنتها', value: review.mastered },
          ].map((item) => (
            <div key={item.label} className="rounded-[2px] border border-[rgb(var(--c-surface)/0.22)] px-2 py-2 text-center">
              <div className="num text-[20px] font-extrabold leading-none">{ar(item.value)}</div>
              <div className="mt-1 text-[10px] font-bold opacity-75">{item.label}</div>
            </div>
          ))}
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <Link
            to="/drill/review"
            className={review.due > 0 ? 'btn-primary !py-2 !text-[12px]' : 'btn-primary !py-2 !text-[12px] opacity-50 pointer-events-none'}
            aria-disabled={review.due === 0}
          >
            <Target size={14} /> ابدأ مراجعة النهارده
          </Link>
          <span className="text-[11px] font-semibold opacity-80">
            {review.due > 0
              ? ar(review.due) + ' سؤال مستحق — كل إجابة صح بتأجّله أطول'
              : 'مفيش أسئلة مستحقة دلوقتي — الإجابات الصح بتأجّل المراجعة'}
          </span>
        </div>
      </section>

      {/* الأخطاء مجمّعة حسب الدرس ونوع السؤال */}
      {groups.length > 0 ? (
        <Card className="mb-4">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
            <div>
              <h2 className="t-section">أخطاؤك حسب الدرس</h2>
              <p className="t-meta mt-0.5">
                {ar(mistakes.length)} سؤال في {ar(groups.length)} درس — كل درس ليه اختبار لوحده
              </p>
            </div>
            <Link to="/drill/wrong" className="btn-ghost !py-1.5 !text-[11px]">
              كل الأخطاء مرة واحدة
            </Link>
          </div>
          <div className="divide-y divide-line/70">
            {groups.map((g) => (
              <div key={g.key} className="flex items-center gap-2 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[12.5px] font-bold">{g.lesson}</span>
                  <span className="t-meta block">
                    {g.branch} · {ar(g.questions.length)} سؤال
                  </span>
                </span>
                <Link
                  to={'/drill/random?lessons=' + encodeURIComponent(g.lesson) + '&count=' + g.questions.length}
                  className="chip !py-1.5 shrink-0"
                >
                  اختبر الدرس
                </Link>
              </div>
            ))}
          </div>
        </Card>
      ) : null}

      {mastered.length > 0 ? (
        <Card className="mb-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="t-section flex items-center gap-1.5">
              <CheckCircle2 size={15} className="text-good" /> أسئلة أتقنتها
            </h2>
            <span className="num text-[12px] font-extrabold text-good">{ar(mastered.length)}</span>
          </div>
          <p className="t-meta mt-1">
            أسئلة جاوبتها صح أكتر من مرة، فبقت بترجع بعد فترة أطول. لسه بتتحسب في إحصائياتك.
          </p>
        </Card>
      ) : null}

      <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="t-section mb-1">اختار امتحان للمراجعة</h2>
          <p className="mb-3 text-[11px] text-muted">القطعة بتفضل ظاهرة مع أسئلتها، والإجابة بتتصحح فورًا.</p>
          <div className="space-y-2">
            {exams.map((exam) => {
              const practice = state.progress['practice:' + exam.id]
              const done = practice ? Object.keys(practice.answers ?? {}).length : 0
              return (
                <Link
                  key={exam.id}
                  to={'/practice/' + exam.id}
                  className="flex items-center justify-between rounded-2xl border border-line/50 bg-surface2/40 px-3.5 py-3 transition hover:border-accent/50 hover:bg-accent/6"
                >
                  <span className="flex items-center gap-2.5">
                    <span className="num grid h-9 w-9 place-items-center rounded-xl bg-accent/12 text-sm font-extrabold text-accent">
                      {ar(exam.number)}
                    </span>
                    <span className="text-[13px] font-bold">{exam.title}</span>
                  </span>
                  <span className="num text-[10px] font-bold text-muted">
                    {frac(done, exam.questionIds.length)} سؤال
                  </span>
                </Link>
              )
            })}
          </div>
        </Card>

        <div className="grid gap-3 sm:gap-4">
          <Link to="/mistakes" className="card flex items-center gap-4 p-5 transition hover:border-bad/40">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-bad/12 text-bad ring-1 ring-bad/25">
              <FileWarning size={22} />
            </span>
            <div className="flex-1">
              <div className="text-sm font-extrabold">مراجعة الأخطاء</div>
              <div className="num text-[11px] text-muted">{ar(mistakes.length)} سؤال محتاج مراجعة</div>
            </div>
            <span className="num text-lg font-extrabold text-bad">{ar(mistakes.length)}</span>
          </Link>

          <Link to="/saved" className="card flex items-center gap-4 p-5 transition hover:border-violet/40">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-violet/12 text-violet ring-1 ring-violet/25">
              <Bookmark size={22} />
            </span>
            <div className="flex-1">
              <div className="text-sm font-extrabold">الأسئلة المحفوظة</div>
              <div className="num text-[11px] text-muted">{ar(saved.length)} سؤال في المفضلة</div>
            </div>
            <span className="num text-lg font-extrabold text-violet">{ar(saved.length)}</span>
          </Link>

          <div className="grid grid-cols-2 gap-3">
            <Link to="/random" className="card grid place-items-center gap-2 p-5 text-center transition hover:border-accent/40">
              <Sparkles size={22} className="text-accent" />
              <span className="text-[13px] font-extrabold">اختبار عشوائي</span>
              <span className="text-[10px] text-muted">مع الحفاظ على القطع</span>
            </Link>
            <Link to="/bank" className="card grid place-items-center gap-2 p-5 text-center transition hover:border-accent2/40">
              <LayoutGrid size={22} className="text-accent2" />
              <span className="text-[13px] font-extrabold">بنك الأسئلة</span>
              <span className="text-[10px] text-muted">كل الـ٢٠٠ سؤال</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
