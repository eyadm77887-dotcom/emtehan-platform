/**
 * «حبر» — نقطة حبر صغيرة بقبعة سن قلم.
 * كائن واحد، شكله واحد، وحالاته بتتغيّر بالـ prop: idle / wave / cheer / listen.
 * لو عايز تشيله: امسح الاستيراد من مكان استخدامه وخلاص.
 */

export type HabrPose = 'idle' | 'wave' | 'cheer' | 'listen'

const LINES: Record<string, string[]> = {
  // سطور قصيرة بالمصري — تفضل ودودة، ومش بتتريق على شغله
  hello: [
    'أنا حبر. كل سؤال بتجاوبه بيرسم سطر في ورقتك.',
    'أهلًا بيك — نبدأ بورقة واحدة، والباقي ييجي.',
  ],
  empty: ['لسه الورقة فاضية. أول سؤال بيبدأ الحكاية.'],
  high: ['برافو! الورقة دي تستاهل تتحط في برواز.'],
  mid: ['تمام كده. شوية تركيز كمان والورقة تكمل.'],
  low: ['الغلط هو الطريق اللي بيوصّل للفهم. راجع الأخطاء دي وارجع تاني.'],
}

export function HabrLine({ kind, seed = 0 }: { kind: keyof typeof LINES; seed?: number }) {
  const arr = LINES[kind]
  return <>{arr[seed % arr.length]}</>
}

export function Habr({
  pose = 'idle',
  className,
}: {
  pose?: HabrPose
  className?: string
}) {
  const waving = pose === 'wave'
  return (
    <svg
      viewBox="0 0 72 82"
      className={[
        'habr',
        pose === 'cheer' ? 'habr-hop' : '',
        pose === 'listen' ? 'habr-listen' : '',
        className || '',
      ].join(' ')}
      aria-hidden="true"
    >
      {/* الجسم: نقطة حبر */}
      <path
        d="M36 12C43.4 24.6 57 34.4 57 48.4C57 61.6 47.6 71.6 36 71.6C24.4 71.6 15 61.6 15 48.4C15 34.4 28.6 24.6 36 12Z"
        fill="rgb(var(--c-ink))"
        stroke="rgb(var(--c-ink))"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      {/* قبعة سن القلم */}
      <path
        d="M36 2.4L45 13.6L36 18.6L27 13.6Z"
        fill="rgb(var(--c-surface))"
        stroke="rgb(var(--c-ink))"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M36 7.4L36 15.6" stroke="rgb(var(--c-cta))" strokeWidth="1.8" strokeLinecap="round" />

      {/* العينين */}
      <g className="habr-eyes">
        <circle cx="29.4" cy="43.6" r="2.7" fill="rgb(var(--c-surface))" />
        <circle cx="42.6" cy="43.6" r="2.7" fill="rgb(var(--c-surface))" />
      </g>
      {/* الفم */}
      <path
        d={pose === 'listen' ? 'M32 52.6C34.4 52 37.6 52 40 52.6' : 'M31.6 51.8C34 54.6 38 54.6 40.4 51.8'}
        stroke="rgb(var(--c-surface))"
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />
      {/* الإيد الشمال — ساكنة */}
      <path
        d="M15.6 47.6C10.4 47 7 49.4 5.6 53"
        stroke="rgb(var(--c-ink))"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      {/* الإيد اليمين — بتسلّم */}
      <g className={waving ? 'habr-arm' : ''}>
        <path
          d="M56.4 46.6C61.6 44.4 64.6 40.4 65.4 35.6"
          stroke="rgb(var(--c-ink))"
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {waving ? (
          <path
            d="M63.6 35.8C64.8 33.4 66.6 32.6 68 33.4"
            stroke="rgb(var(--c-cta))"
            strokeWidth="2"
            strokeLinecap="round"
            fill="none"
          />
        ) : null}
      </g>
      {/* رجلين */}
      <path d="M29 71.4L27.4 76" stroke="rgb(var(--c-ink))" strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M43 71.4L44.6 76" stroke="rgb(var(--c-ink))" strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** تحية قصيرة على الرئيسية — الرسمة + سطر واحد، مش أكتر */
export function HabrHello({ className }: { className?: string }) {
  return (
    <div className={['flex items-center gap-3', className || ''].join(' ')}>
      <Habr pose="wave" className="h-12 w-12 shrink-0 sm:h-14 sm:w-14" />
      <p className="t-body text-ink/85">
        <HabrLine kind="hello" />
      </p>
    </div>
  )
}

/** سطر النتيجة: بيحتفل مع الدرجة العالية ويهدّي مع الواطية */
export function HabrResult({ pct }: { pct: number }) {
  const high = pct >= 70
  const mid = pct >= 50 && pct < 70
  return (
    <div className="flex items-center gap-3">
      <Habr pose={high ? 'cheer' : 'listen'} className="h-12 w-12 shrink-0" />
      <p className="t-body text-ink/85">
        <HabrLine kind={high ? 'high' : mid ? 'mid' : 'low'} />
      </p>
    </div>
  )
}
