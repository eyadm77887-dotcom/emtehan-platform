import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Search } from 'lucide-react'
import { allQuestions, passages } from '../data/content'
import { toggleFavorite, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { Card, PageHeader } from '../components/ui'
import { DoodlePlane } from '../components/doodles'
import { RichText } from '../components/RichText'

export default function SearchPage() {
  const state = useAppState()
  const [term, setTerm] = useState('')

  const t = term.trim()
  const results = useMemo(() => {
    if (t.length < 2) return []
    return allQuestions.filter((q) => {
      if (q.text.includes(t)) return true
      if (q.options.some((o) => o.text.includes(t))) return true
      const passage = passages.find((p) => p.id === q.passageId)
      return !!passage && passage.text.includes(t)
    })
  }, [t])

  const passageHits = useMemo(
    () => (t.length < 2 ? [] : passages.filter((p) => p.text.includes(t))),
    [t],
  )

  return (
    <div>
      <PageHeader
        mark={<DoodlePlane />}
        icon={<Search size={20} />}
        title="بحث في الأسئلة"
        subtitle="دوّر في نص الأسئلة والخيارات ونصوص القطع — البحث بيشتغل على المحتوى كله"
      />

      <Card className="mb-4">
        <div className="flex items-center gap-2">
          <Search size={18} className="text-accent" />
          <input
            autoFocus
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="اكتب كلمة أو جزء من عبارة… مثال: استعارة، عنترة، تكنولوجيا"
            className="field !border-0 !bg-transparent !px-0 !text-[15px] focus:!ring-0"
          />
          {term ? (
            <button onClick={() => setTerm('')} className="text-[11px] font-bold text-muted">
              مسح
            </button>
          ) : null}
        </div>
      </Card>

      {t.length < 2 ? (
        <p className="py-10 text-center text-sm text-muted">اكتب حرفين على الأقل للبحث.</p>
      ) : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-3 text-[11px] font-bold text-muted">
            <span className="num">{ar(results.length)} سؤال فيه الكلمة</span>
            <span className="num">{ar(passageHits.length)} قطعة فيها الكلمة</span>
          </div>

          <div className="space-y-2">
            {results.map((q) => {
              const favorite = state.favorites.includes(q.id)
              return (
                <Card key={q.id} className="flex items-start gap-3 !p-3.5">
                  <span className="num mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-surface2/70 text-[11px] font-extrabold">
                    {q.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="mb-1 text-[10px] font-bold text-muted">
                      {q.examTitle} · {q.branch}
                      {q.lesson ? ' · ' + q.lesson : ''}
                    </div>
                    <p className="content-text text-[14px] font-bold leading-7"><RichText text={q.text} /></p>
                    <div className="mt-1 flex flex-wrap gap-1.5">
                      {q.options.map((o) => (
                        <span
                          key={o.key}
                          className="rounded-lg border border-line/40 bg-surface2/40 px-1.5 py-0.5 text-[10px] text-muted"
                        >
                          <span className="num font-bold">{o.key}</span> {o.text}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      onClick={() => toggleFavorite(q.id)}
                      className={
                        'grid h-8 w-8 place-items-center rounded-lg border ' +
                        (favorite
                          ? 'border-violet/50 bg-violet/15 text-violet'
                          : 'border-line/50 text-muted')
                      }
                      aria-label="حفظ"
                    >
                      <Bookmark size={13} fill={favorite ? 'currentColor' : 'none'} />
                    </button>
                    <Link
                      to={'/drill/single?q=' + q.id}
                      className="rounded-lg border border-accent/40 bg-accent/10 px-2.5 py-1.5 text-[11px] font-bold text-accent"
                    >
                      افتح
                    </Link>
                  </div>
                </Card>
              )
            })}
          </div>

          {passageHits.length > 0 ? (
            <Card className="mt-4">
              <h3 className="mb-2 t-section">قطع فيها الكلمة</h3>
              <div className="space-y-2">
                {passageHits.map((p) => (
                  <div key={p.id} className="rounded-xl border border-line/40 bg-surface2/30 p-2.5">
                    <div className="text-[10px] font-bold text-muted">
                      {p.examTitle} · {p.branch}
                      {p.lesson ? ' · ' + p.lesson : ''} · صفحة {ar(p.pageStart)}
                    </div>
                    <p className="line-clamp-2 text-[11px] leading-6 text-ink/80">{p.text}</p>
                  </div>
                ))}
              </div>
            </Card>
          ) : null}
        </>
      )}
    </div>
  )
}
