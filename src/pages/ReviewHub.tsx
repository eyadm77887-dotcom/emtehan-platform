import { Link } from 'react-router-dom'
import { Bookmark, FileWarning, LayoutGrid, Repeat, Sparkles } from 'lucide-react'
import { exams } from '../data/content'
import { favoriteQuestions, unresolvedMistakeQuestions } from '../analytics/stats'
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
