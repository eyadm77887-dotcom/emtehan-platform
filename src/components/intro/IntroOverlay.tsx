import { useCallback, useEffect, useRef, useState } from 'react'
import { Volume2, VolumeX, X } from 'lucide-react'
import { INTRO_SKIP_ON_DEEP_LINK, INTRO_VIDEO_PATH } from '../../config'

/**
 * مقدمة سينمائية: فيديو رأس (9:16) بيتشغّل أول ما حد يفتح الموقع، مرة واحدة في الجلسة.
 * كل حاجة معزولة هنا: مفيش أي حاجة في التطبيق بتعرف عنها حاجة غير إنها بتتركّب جنبه.
 */

const SESSION_KEY = 'etqan.intro.seen'
const FADE_MS = 600
const PRIME_TIMEOUT_MS = 5000
const INK = '#0B1120'
const PAPER = '#F5F1E8'
const NAVY = '#243B64'
const RED = '#B64036'

type Phase = 'prime' | 'playing' | 'leaving' | 'done'

function seenThisSession(): boolean {
  try {
    return sessionStorage.getItem(SESSION_KEY) === '1'
  } catch {
    return false
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    /* التخزين مقفول — المقدمة هتظهر تاني، مش مشكلة */
  }
}

function reducedMotion(): boolean {
  try {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches
  } catch {
    return false
  }
}

function openedOnDeepLink(): boolean {
  const hash = window.location.hash.replace(/^#/, '')
  return Boolean(hash) && hash !== '/'
}

function shouldRun(): boolean {
  if (typeof window === 'undefined') return false
  if (!INTRO_VIDEO_PATH) return false
  if (seenThisSession()) return false
  if (reducedMotion()) return false
  if (INTRO_SKIP_ON_DEEP_LINK && openedOnDeepLink()) return false
  return true
}

export function IntroOverlay() {
  const [enabled] = useState(shouldRun)
  const [phase, setPhase] = useState<Phase>('prime')
  const [visible, setVisible] = useState(false)
  const [progress, setProgress] = useState(0)
  const [muted, setMuted] = useState(true)
  const [hasAudio, setHasAudio] = useState(false)

  const fgRef = useRef<HTMLVideoElement | null>(null)
  const bgRef = useRef<HTMLVideoElement | null>(null)
  const rafRef = useRef<number | null>(null)
  const finishedRef = useRef(false)
  const startedRef = useRef(false)
  const timeoutRef = useRef<number | null>(null)

  const src = import.meta.env.BASE_URL + INTRO_VIDEO_PATH

  const stopLoop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  /** إنهاء المقدمة: تلاشي ٦٠٠ms ثم تفكيك عناصر الفيديو خالص. */
  const finish = useCallback(
    (remember: boolean) => {
      if (finishedRef.current) return
      finishedRef.current = true
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
      stopLoop()
      if (remember) markSeen()
      setPhase('leaving')
      window.setTimeout(() => {
        for (const v of [fgRef.current, bgRef.current]) {
          if (!v) continue
          try {
            v.pause()
            v.removeAttribute('src')
            v.load()
          } catch {
            /* خلاص */
          }
        }
        setPhase('done')
      }, FADE_MS)
    },
    [stopLoop],
  )

  /* قفل التمرير طول ما المقدمة ظاهرة، وفتحه بعد كده */
  useEffect(() => {
    if (!enabled) return
    const locked = visible && phase !== 'done'
    const html = document.documentElement
    const body = document.body
    if (locked) {
      html.style.overflow = 'hidden'
      body.style.overflow = 'hidden'
    }
    return () => {
      html.style.overflow = ''
      body.style.overflow = ''
    }
  }, [enabled, visible, phase])

  /* لو الفيديو ما اشتغلش في الوقت ده، نفتح الموقع عادي */
  useEffect(() => {
    if (!enabled) return
    timeoutRef.current = window.setTimeout(() => {
      if (!startedRef.current) finish(false)
    }, PRIME_TIMEOUT_MS)
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    }
  }, [enabled, finish])

  /* تشغيل + متابعة التقدم + مزامنة الخلفية */
  const startPlayback = useCallback(() => {
    const fg = fgRef.current
    if (!fg || startedRef.current || finishedRef.current) return
    startedRef.current = true
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
    setVisible(true)
    const attempt = fg.play()
    if (attempt && typeof attempt.catch === 'function') {
      attempt.catch(() => finish(false))
    }
    const bg = bgRef.current
    if (bg) {
      bg.muted = true
      const bgPlay = bg.play()
      if (bgPlay && typeof bgPlay.catch === 'function') bgPlay.catch(() => undefined)
    }
    const tick = () => {
      const v = fgRef.current
      if (!v) return
      const d = Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 8
      setProgress(Math.min(100, (v.currentTime / d) * 100))
      const b = bgRef.current
      if (b && Math.abs(b.currentTime - v.currentTime) > 0.25) b.currentTime = v.currentTime
      if (!v.paused && !v.ended) rafRef.current = requestAnimationFrame(tick)
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [finish])

  useEffect(() => stopLoop, [stopLoop])

  if (!enabled || phase === 'done') return null

  const leaving = phase === 'leaving'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="مقدمة المنصة"
      className="fixed inset-0 z-[120] overflow-hidden"
      style={{
        background: INK,
        opacity: visible && !leaving ? 1 : 0,
        transform: leaving ? 'scale(1.04)' : 'scale(1)',
        transition: `opacity ${FADE_MS}ms ease, transform ${FADE_MS}ms ease`,
        pointerEvents: visible && !leaving ? 'auto' : 'none',
      }}
    >
      {/* الخلفية: نفس الفيديو مكبّر ومموّه — بتدي امتلاء الشاشة من غير أشرطة سودة */}
      <video
        ref={bgRef}
        src={src}
        muted
        playsInline
        preload="auto"
        aria-hidden="true"
        tabIndex={-1}
        className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover"
        style={{ filter: 'blur(30px) saturate(1.06) brightness(1.08)' }}
      />
      {/* على الموبايل: تعتيم خفيف جدًا بس، عشان الأشرطة فوق وتحت تبقى امتداد للورق مش بار أسود */}
      <div
        className="pointer-events-none absolute inset-0 sm:hidden"
        style={{ background: 'rgba(11,17,32,0.05)' }}
      />
      {/* على الديسكتوب: فينييت خفيف يدوّر الحواف من غير ما يبقى غامق */}
      <div
        className="pointer-events-none absolute inset-0 hidden sm:block"
        style={{
          background:
            'radial-gradient(120% 88% at 50% 50%, rgba(11,17,32,0.08) 32%, rgba(11,17,32,0.34) 100%)',
        }}
      />

      {/* الفيديو نفسه: على الموبايل مليان الشاشة بنسبة 9:16 من غير تشويه، وعلى الديسكتوب في الوسط */}
      <div className="relative z-10 grid h-full w-full place-items-center">
        <video
          ref={fgRef}
          src={src}
          muted={muted}
          playsInline
          autoPlay
          preload="auto"
          disablePictureInPicture
          controls={false}
          onCanPlay={startPlayback}
          onPlaying={() => setPhase('playing')}
          onTimeUpdate={() => {
            const v = fgRef.current
            if (!v || hasAudio) return
            const w = v as HTMLVideoElement & { webkitAudioDecodedByteCount?: number; mozHasAudio?: boolean }
            if ((w.webkitAudioDecodedByteCount ?? 0) > 0 || w.mozHasAudio) setHasAudio(true)
          }}
          onEnded={() => finish(true)}
          onError={() => finish(false)}
          className="h-full w-full object-contain sm:h-[min(92vh,860px)] sm:w-auto sm:max-w-[92vw] sm:rounded-[6px] sm:shadow-[0_30px_90px_rgba(0,0,0,0.55)]"
          style={{ background: 'transparent' }}
        />

        {/* شريط تحكم علوي */}
        <div className="absolute inset-x-0 top-0 flex items-center justify-between gap-3 p-4 sm:p-5">
          <button
            type="button"
            onClick={() => finish(true)}
            autoFocus
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-[12px] font-bold transition hover:brightness-95 focus:outline-none focus-visible:ring-2"
            style={{
              background: PAPER,
              color: NAVY,
              borderColor: 'rgba(36,59,100,0.28)',
              boxShadow: '0 2px 14px rgba(11,17,32,0.22)',
            }}
          >
            <X size={14} />
            تخطي المقدمة
          </button>

          {hasAudio ? (
            <button
              type="button"
              onClick={() => {
                const v = fgRef.current
                if (!v) return
                const next = !muted
                v.muted = next
                setMuted(next)
              }}
              aria-pressed={!muted}
              aria-label={muted ? 'تشغيل الصوت' : 'كتم الصوت'}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-2 text-[11px] font-bold transition hover:brightness-95"
              style={{ background: 'rgba(245,241,232,0.92)', color: NAVY, borderColor: 'rgba(36,59,100,0.18)' }}
            >
              {muted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              {muted ? 'الصوت مقفول' : 'الصوت شغّال'}
            </button>
          ) : null}
        </div>

        {/* شريط التقدم */}
        <div className="absolute inset-x-0 bottom-0 h-[3px]" style={{ background: 'rgba(245,241,232,0.16)' }}>
          <div
            className="h-full"
            style={{ width: `${progress}%`, background: RED, transition: 'width 120ms linear' }}
          />
        </div>
      </div>
    </div>
  )
}
