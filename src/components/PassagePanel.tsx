import { useRef, useState } from 'react'
import { BookOpen, Eraser, Highlighter, Minus, Plus } from 'lucide-react'
import type { Passage } from '../types'
import { addHighlight, clearPassageHighlights, setFontSize, useAppState } from '../storage/store'
import { ar } from '../utils/format'
import { cn } from './ui'

function HighlightBlock({
  blockKey,
  text,
  active,
  className,
}: {
  blockKey: string
  text: string
  active: boolean
  className?: string
}) {
  const state = useAppState()
  const ref = useRef<HTMLSpanElement>(null)
  const ranges = (state.highlights[blockKey] ?? []).filter(
    (r) => r.start < text.length && r.end > 0,
  )

  const segments: { t: string; mark: boolean }[] = []
  let cursor = 0
  for (const r of ranges) {
    const start = Math.max(0, Math.min(text.length, r.start))
    const end = Math.max(0, Math.min(text.length, r.end))
    if (start > cursor) segments.push({ t: text.slice(cursor, start), mark: false })
    if (end > start) segments.push({ t: text.slice(start, end), mark: true })
    cursor = Math.max(cursor, end)
  }
  if (cursor < text.length) segments.push({ t: text.slice(cursor), mark: false })

  const onSelect = () => {
    if (!active) return
    const sel = window.getSelection()
    if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return
    const range = sel.getRangeAt(0)
    const el = ref.current
    if (!el || !el.contains(range.startContainer) || !el.contains(range.endContainer)) return
    const pre = range.cloneRange()
    pre.selectNodeContents(el)
    pre.setEnd(range.startContainer, range.startOffset)
    const start = pre.toString().length
    const len = range.toString().length
    if (len > 0) addHighlight(blockKey, { start, end: start + len })
    sel.removeAllRanges()
  }

  return (
    <span
      ref={ref}
      onMouseUp={onSelect}
      onTouchEnd={onSelect}
      className={cn(active && 'cursor-text rounded-[3px] outline-dashed outline-1 outline-warn/40', className)}
    >
      {segments.map((s, i) =>
        s.mark ? (
          <mark key={i} className="passage-mark text-ink">
            {s.t}
          </mark>
        ) : (
          <span key={i}>{s.t}</span>
        ),
      )}
    </span>
  )
}

export function PassageBody({ passage, size }: { passage: Passage; size: number }) {
  const [active, setActive] = useState(false)
  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <span className="chip chip-active">
          <BookOpen size={13} /> القطعة
        </span>
        {passage.lesson ? <span className="chip">{passage.lesson}</span> : <span className="chip">{passage.branch}</span>}
        <span className="chip">
          صفحة {ar(passage.pageStart)}
          {passage.pageEnd !== passage.pageStart ? '–' + ar(passage.pageEnd) : ''}
        </span>
      </div>

      <div
        className="passage-body max-h-none overflow-y-auto scroll-thin rounded-2xl border border-line/40 bg-surface2/40 p-4 lg:max-h-[calc(100vh-19rem)]"
        style={{ fontSize: size }}
      >
        {passage.lines.map((line, li) =>
          line.type === 'verse' ? (
            <div key={li} className="my-1.5 flex items-start gap-2 sm:gap-3">
              <HighlightBlock
                blockKey={passage.id + ':' + li + ':0'}
                text={line.blocks[0]}
                active={active}
                className="flex-1 text-right font-semibold"
              />
              <span className="mt-3 h-px w-3 shrink-0 bg-line/60 sm:w-6" />
              <HighlightBlock
                blockKey={passage.id + ':' + li + ':1'}
                text={line.blocks[1]}
                active={active}
                className="flex-1 text-left font-semibold"
              />
            </div>
          ) : (
            <p key={li} className="mb-2.5 last:mb-0">
              <HighlightBlock blockKey={passage.id + ':' + li + ':0'} text={line.blocks[0]} active={active} />
            </p>
          ),
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={() => setActive((v) => !v)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition',
            active
              ? 'border-warn/60 bg-warn/15 text-warn'
              : 'border-line/50 bg-surface2/50 text-muted hover:text-ink',
          )}
        >
          <Highlighter size={13} /> {active ? 'قلم التظليل مُفعّل' : 'ظلّل النص المهم'}
        </button>
        <button
          onClick={() => clearPassageHighlights(passage.id)}
          className="inline-flex items-center gap-1 rounded-xl border border-line/50 bg-surface2/50 px-2.5 py-1.5 text-[11px] font-bold text-muted transition hover:text-bad"
        >
          <Eraser size={13} /> مسح التظليل
        </button>
      </div>
      {active ? (
        <p className="mt-2 text-[11px] leading-5 text-warn/90">
          اسحب على الكلمات اللي عايز تظلّلها، وهتفضل محفوظة مع القطعة.
        </p>
      ) : null}
    </div>
  )
}

export function FontControls() {
  const { fontSize } = useAppState()
  return (
    <div className="flex items-center gap-1 rounded-xl border border-line/50 bg-surface2/50 p-0.5">
      <button
        onClick={() => setFontSize(fontSize - 1)}
        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-surface/70 hover:text-ink"
        aria-label="تصغير الخط"
      >
        <Minus size={13} />
      </button>
      <span className="num min-w-6 text-center text-[11px] font-bold text-muted">{ar(fontSize)}</span>
      <button
        onClick={() => setFontSize(fontSize + 1)}
        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition hover:bg-surface/70 hover:text-ink"
        aria-label="تكبير الخط"
      >
        <Plus size={13} />
      </button>
    </div>
  )
}

export function PassagePanel({ passage }: { passage: Passage }) {
  const { fontSize } = useAppState()
  return (
    <div className="card p-4 sm:p-5 lg:sticky lg:top-6">
      <div className="mb-2 flex items-center justify-between gap-2">
        <h2 className="text-sm font-extrabold">قطعة القراءة</h2>
        <FontControls />
      </div>
      <PassageBody passage={passage} size={fontSize} />
    </div>
  )
}
