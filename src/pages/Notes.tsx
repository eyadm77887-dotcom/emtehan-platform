import { useState } from 'react'
import { BookOpen, Info } from 'lucide-react'
import { REVIEW_FLAGS } from '../data/content'
import { ar } from '../utils/format'
import { Card, Notice, PageHeader, cn } from '../components/ui'
import { DoodleCoffee } from '../components/doodles'

export default function Notes() {
  const [filter, setFilter] = useState<'book' | 'source'>('book')
  const bookNotes = REVIEW_FLAGS.filter((f) => f.exam > 0)
  const sourceNotes = REVIEW_FLAGS.filter((f) => f.exam === 0)
  const list = filter === 'book' ? bookNotes : sourceNotes

  return (
    <div>
      <PageHeader
        mark={<DoodleCoffee />}
        icon={<BookOpen size={20} />}
        title="ملاحظات على الكتاب"
        subtitle="مواضع فيها أخطاء مطبعية أو ضبط مش واضح في الكتاب — اتسجلت زي ما هي، والمحتوى نفسه ما اتعدلش"
      />

      <Notice tone="warn" icon={<Info size={15} />}>
        المحتوى منقول حرفيًا من الكتاب. لو فيه كلمة مشوّهة أو ضبط مش واضح، بنسجّلها هنا بدل ما نصلّحها
        من نفسنا — علشان تراجعها من الأصل لو احتجت.
      </Notice>

      <div className="my-3 flex gap-1.5">
        <button onClick={() => setFilter('book')} className={cn('chip', filter === 'book' && 'chip-active')}>
          ملاحظات على الأسئلة <span className="num opacity-70">{ar(bookNotes.length)}</span>
        </button>
        <button onClick={() => setFilter('source')} className={cn('chip', filter === 'source' && 'chip-active')}>
          ملاحظات على المصدر <span className="num opacity-70">{ar(sourceNotes.length)}</span>
        </button>
      </div>

      <div className="space-y-2">
        {list.map((f, i) => (
          <Card key={i} className="!p-4">
            <div className="mb-1.5 flex flex-wrap items-center gap-2 text-[10px] font-bold">
              <span className="chip">صفحة {ar(f.page)}</span>
              {f.exam > 0 ? (
                <span className="chip chip-active">
                  امتحان {ar(f.exam)} · سؤال {ar(f.question)}
                </span>
              ) : (
                <span className="chip">المصدر</span>
              )}
            </div>
            <p className="text-[13px] leading-7 text-ink/90">{f.issue}</p>
          </Card>
        ))}
      </div>
    </div>
  )
}
