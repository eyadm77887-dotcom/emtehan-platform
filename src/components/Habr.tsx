/**
 * «حبر» — نقطة حبر صغيرة، عيلة واحدة بخمس أشكال.
 * variant: boy1 | boy2 | boy3 | girl1 | girl2
 * الحالات: idle / wave / cheer / listen
 * كل الرسم SVG جوه الكود، حبر أزرق ولمسة أحمر، من غير تدرجات.
 */

import mascotGirl from '../assets/stickers/mascot-girl.webp'
import mascotBoy from '../assets/stickers/mascot-boy.webp'

export type HabrPose = 'idle' | 'wave' | 'cheer' | 'listen'
export type HabrVariant = 'boy1' | 'boy2' | 'boy3' | 'girl1' | 'girl2'

export const HABR_VARIANTS: HabrVariant[] = ['boy1', 'boy2', 'boy3', 'girl1', 'girl2']

const INK = 'rgb(var(--c-ink))'
const PAPER = 'rgb(var(--c-surface))'
const RED = 'rgb(var(--c-cta))'

const LINES: Record<string, string[]> = {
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
  variant = 'boy1',
  className,
}: {
  pose?: HabrPose
  variant?: HabrVariant
  className?: string
}) {
  const waving = pose === 'wave'
  const listen = pose === 'listen'
  const girl = variant === 'girl1' || variant === 'girl2'

  return (
    <svg
      viewBox="0 0 72 82"
      className={[
        'habr',
        pose === 'cheer' ? 'habr-hop' : '',
        listen ? 'habr-listen' : '',
        className || '',
      ].join(' ')}
      aria-hidden="true"
    >
      {/* الجسم: نقطة حبر */}
      <path
        d="M36 12C43.4 24.6 57 34.4 57 48.4C57 61.6 47.6 71.6 36 71.6C24.4 71.6 15 61.6 15 48.4C15 34.4 28.6 24.6 36 12Z"
        fill={INK}
        stroke={INK}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />

      {/* ===== ملحقات كل شكل ===== */}
      {variant === 'boy1' ? (
        <>
          <path d="M36 2.4L45 13.6L36 18.6L27 13.6Z" fill={PAPER} stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M36 7.4L36 15.6" stroke={RED} strokeWidth="1.8" strokeLinecap="round" />
        </>
      ) : null}

      {variant === 'boy2' ? (
        <>
          {/* نظارة دايرية */}
          <g stroke={PAPER} strokeWidth="1.7" fill="none">
            <circle cx="29.2" cy="43.4" r="5.4" />
            <circle cx="42.8" cy="43.4" r="5.4" />
            <path d="M34.6 43.4L37.4 43.4" />
          </g>
          {/* قلم مستخبي ورا الجسم */}
          <g stroke={INK} strokeWidth="2.1" strokeLinecap="round" fill="none">
            <path d="M56.4 30.6L66.4 17.4" />
          </g>
          <path d="M66.4 17.4L68.6 14.4" stroke={RED} strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : null}

      {variant === 'boy3' ? (
        <>
          {/* ياقة قميص المدرسة — على حرف الجسم من تحت */}
          <g stroke={PAPER} strokeWidth="1.8" strokeLinecap="round" fill="none">
            <path d="M31.4 62.6L36 67.6L40.6 62.6" />
          </g>
          {/* حزام الشنطة — خط ورقي على الجسم مع إبزيم أحمر */}
          <g stroke={PAPER} strokeWidth="1.7" strokeLinecap="round" fill="none" opacity="0.92">
            <path d="M20.4 50.6L45.4 68.6" />
          </g>
          <circle cx="45.4" cy="68.6" r="2" fill={RED} />
        </>
      ) : null}

      {variant === 'girl1' ? (
        <>
          {/* حجاب بسيط: إطار ورقي حوالين الوش */}
          <path
            d="M14.6 58C9.4 31 20 8.4 36 8.4C52 8.4 62.6 31 57.4 58"
            stroke={PAPER}
            strokeWidth="5.6"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M19.4 53.4C16.4 35.4 24.6 19.6 36 19.6C47.4 19.6 55.6 35.4 52.6 53.4"
            stroke={INK}
            strokeWidth="1.3"
            strokeLinecap="round"
            fill="none"
            opacity="0.45"
          />
          {/* قلم في الإيد الشمال */}
          <g stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M7.4 51.6L1.6 61.4" />
          </g>
          <path d="M1.6 61.4L0.4 63.6" stroke={RED} strokeWidth="2.2" strokeLinecap="round" />
        </>
      ) : null}

      {variant === 'girl2' ? (
        <>
          {/* ضفيرة على الجنب بشريطة حمرا */}
          <path
            d="M18.4 28.6C10.6 31.6 7 42.4 10.4 52C12.4 57.2 17.8 56.4 18.8 51C19.8 44.4 21.4 35 18.4 28.6Z"
            fill={PAPER}
            stroke={INK}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path d="M16.6 30.6L23 33.6" stroke={RED} strokeWidth="2.6" strokeLinecap="round" />
          {/* أكمام طويلة: خطوط الكم */}
          <g stroke={PAPER} strokeWidth="1.7" strokeLinecap="round" fill="none">
            <path d="M9.4 50.6L13 52.4" />
            <path d="M60.4 47.6L64.4 45.6" />
          </g>
        </>
      ) : null}

      {/* العينين */}
      <g className="habr-eyes">
        <circle cx="29.4" cy={girl ? 45.4 : 43.6} r="2.7" fill={PAPER} />
        <circle cx="42.6" cy={girl ? 45.4 : 43.6} r="2.7" fill={PAPER} />
      </g>
      {/* خدود حمرا لشكلين بس */}
      {variant === 'girl2' || variant === 'boy1' ? (
        <g opacity="0.85">
          <circle cx="24.6" cy="49.4" r="1.5" fill={RED} />
          <circle cx="47.4" cy="49.4" r="1.5" fill={RED} />
        </g>
      ) : null}

      {/* الفم */}
      <path
        d={
          listen
            ? 'M32 53.4C34.4 52.8 37.6 52.8 40 53.4'
            : variant === 'girl2' || variant === 'boy3'
              ? 'M31 52.4C34 56.4 38 56.4 41 52.4'
              : 'M31.6 51.8C34 54.6 38 54.6 40.4 51.8'
        }
        stroke={PAPER}
        strokeWidth="1.9"
        strokeLinecap="round"
        fill="none"
      />

      {/* الإيد الشمال */}
      {variant === 'boy2' ? (
        <path
          d="M15.6 49.6C19.6 53.6 24.6 55.6 28.6 55.6"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      ) : (
        <path
          d="M15.6 47.6C10.4 47 7 49.4 5.6 53"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* الإيد اليمين — بتسلّم في وضع الترحيب */}
      <g className={waving || variant === 'boy3' || variant === 'girl2' ? 'habr-arm' : ''}>
        <path
          d="M56.4 46.6C61.6 44.4 64.6 40.4 65.4 35.6"
          stroke={INK}
          strokeWidth="2"
          strokeLinecap="round"
          fill="none"
        />
        {waving || variant === 'boy3' || variant === 'girl2' ? (
          <circle cx="65.4" cy="35.4" r="2.9" fill={INK} />
        ) : null}
      </g>

      {/* رجلين */}
      <path d="M29 71.4L27.4 76" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
      <path d="M43 71.4L44.6 76" stroke={INK} strokeWidth="2" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** تحية قصيرة على الرئيسية — الرسمة + سطر واحد، مش أكتر */
export function HabrHello({ className }: { className?: string }) {
  return (
    <div className={['flex items-center gap-3', className || ''].join(' ')}>
      <img src={mascotGirl} alt="" className="h-20 w-auto shrink-0 sm:h-24" draggable={false} />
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
      <img src={mascotBoy} alt="" className="h-20 w-auto shrink-0 sm:h-24" draggable={false} />
      <p className="t-body text-ink/85">
        <HabrLine kind={high ? 'high' : mid ? 'mid' : 'low'} />
      </p>
    </div>
  )
}
