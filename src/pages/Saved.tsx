import { Link } from 'react-router-dom'
import { Bookmark, Play } from 'lucide-react'
import { favoriteQuestions } from '../analytics/stats'
import { toggleFavorite, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { Card, EmptyState, PageHeader } from '../components/ui'
import { DoodlePlane } from '../components/doodles'
import { Mascot } from '../components/Mascot'
import { RichText } from '../components/RichText'

export default function Saved() {
  const state = useAppState()
  const list = favoriteQuestions(state)

  return (
    <div>
      <PageHeader
        mark={<DoodlePlane />}
        icon={<Bookmark size={20} />}
        title="الأسئلة المحفوظة"
        subtitle="الأسئلة اللي حفظتها من وضع المراجعة أو بنك الأسئلة"
        actions={
          list.length > 0 ? (
            <Link to="/drill/saved" className="btn-primary !py-2 !text-[12px]">
              <Play size={14} /> ذاكرهم كلهم
            </Link>
          ) : null
        }
      />

      {list.length === 0 ? (
        <EmptyState
          art={<Mascot name="mascot-girl-think" className="h-24 w-auto" />}
          icon={<Bookmark size={22} />}
          title="مفيش أسئلة محفوظة"
          body="اضغط علامة الحفظ في أي سؤال في وضع المراجعة أو بنك الأسئلة وهتلاقيه هنا."
          action={
            <Link to="/bank" className="btn-primary">
              افتح بنك الأسئلة
            </Link>
          }
        />
      ) : (
        <div className="space-y-2">
          {list.map((q) => (
            <Card key={q.id} className="flex items-start gap-3 !p-3.5">
              <span className="num mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-violet/12 text-[11px] font-extrabold text-violet">
                {q.number}
              </span>
              <div className="min-w-0 flex-1">
                <div className="mb-1 text-[10px] font-bold text-muted">
                  {q.examTitle} · {q.branch}
                  {q.lesson ? ' · ' + q.lesson : ''}
                </div>
                <p className="content-text line-clamp-2 text-[14px] font-bold leading-7"><RichText text={q.text} /></p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <button
                  onClick={() => toggleFavorite(q.id)}
                  className="rounded-lg border border-violet/40 bg-violet/10 px-2 py-1.5 text-[10px] font-bold text-violet"
                >
                  شيل
                </button>
                <Link
                  to={'/drill/single?q=' + q.id}
                  className="rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-[11px] font-bold text-accent"
                >
                  افتح
                </Link>
              </div>
            </Card>
          ))}
          <p className="pt-1 text-center text-[10px] text-muted">إجمالي {ar(list.length)} سؤال محفوظ</p>
        </div>
      )}
    </div>
  )
}
