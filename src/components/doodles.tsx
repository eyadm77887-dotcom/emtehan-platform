/**
 * رسومات يدوية بحبر على ورق — SVG جوه الكود، من غير صور خارجية.
 * قاعدة واحدة للعيلة كلها: خط حبر أزرق، وزن ٢.٢، أطراف مدوّرة،
 * وميل بسيط في الخطوط عشان تبان مرسومة بإيد مش مولّدة.
 */

type DoodleProps = { className?: string; strokeWidth?: number }

const base = (sw = 2.2) => ({
  fill: 'none' as const,
  stroke: 'currentColor',
  strokeWidth: sw,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
})

/** ورقة وقلم — بتتكتب عليها سطور */
export function DoodlePaperPen({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M16 15C34 12.4 58 15.6 74 13.4C75.8 33 74.6 58 75.6 82.6C56 84.6 34 81 19.4 83.4C17 59 18.4 35 16 15Z" />
        <path d="M27 33C40 30.6 54 33.8 65 31.4" />
        <path d="M27 45C41 42.8 55 45.6 64 43.4" />
        <path d="M27 57C36 55.4 44 57.4 51 56" />
        <path d="M58 70L78 45" />
        <path d="M78 45L83.4 38.2C85 36.2 88 37 88.4 39.6C88.8 41.6 87 44 85.4 46.2L81 52" />
      </g>
      <g {...base(2.6)} className="text-cta">
        <path d="M27 69C40 66.4 52 71 66 66.8" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** علامة صح بتترسم — للحظات النجاح */
export function DoodleCheck({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)} opacity="0.45">
        <path d="M48 13C70 10.6 85 27 84 47.4C83 69 65 85.6 45.6 84.4C25 83 11.6 66 13.4 45.6C15 26.6 28 14.4 48 13Z" />
      </g>
      <g {...base(2.8)} className="text-cta">
        <path d="M29 50.5L42.4 64L70.6 32.4" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** رزمة ورق — للقوائم والأرشيف */
export function DoodleStack({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M22 22C40 19.6 60 22.4 76 20.6C77.4 32 76.6 42 77.2 52C60 54 40 51.6 23.4 53.6C21.6 42 22.4 32 22 22Z" opacity="0.5" />
        <path d="M19 34C37 31.6 59 34.6 75 32.6C76.4 46 75.6 58 76.2 70C58 72 36 69.6 20.4 71.6C18.6 58 19.4 46 19 34Z" opacity="0.75" />
        <path d="M16 48C34 45.4 58 48.6 74 46.4C75.4 60 74.6 72 75.2 84C56 86 32 83.6 17.4 85.6C15.6 72 16.4 60 16 48Z" />
        <path d="M27 62C38 60.4 48 62.6 57 60.8" />
      </g>
      <g {...base(2.6)} className="text-cta">
        <path d="M63 54.6C66 54.2 68.6 54.8 70.6 54.4" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** أثر فنجان قهوة — للثبات والهدوء */
export function DoodleCoffee({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M50 20C70 17.6 82 32 80 48.4C78 66 62 78.6 45 76.4C27 74.2 17 60 19.4 43.4C21.8 27 33 22.2 50 20Z" />
        <path d="M56 28C70 27 78 36 76.6 47.6C75 60 64 68.6 52 67C40 65.4 32.6 56 34 45C35.4 34.6 44 28.6 56 28Z" opacity="0.55" />
      </g>
      <g {...base(2.6)} className="text-cta">
        <path d="M40 44C43 41.4 47.6 41.6 50 44.6" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** إيد ماسكة قلم — للكتابة والمراجعة */
export function DoodleHandPencil({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M30 82L62 22" />
        <path d="M62 22L66.6 14.6C67.8 12.8 70.6 13 71.4 15C72 16.6 70.6 18.6 69.4 20.4L65 28" />
        <path d="M30 82L26.4 88.4C25.6 89.8 23.6 89.6 23 88L20.4 80.6C19.8 79 21.4 77.6 23 78.2L30 82Z" />
        <path d="M44 62C50 58.6 58 59 62 63C66 67 66 73 62 76.6C58 80.2 50 80.6 44 77.4" />
        <path d="M38 74C34 70.6 33 65 36 61C39 57 45 56.4 49 58.4" />
      </g>
      <g {...base(2.6)} className="text-cta">
        <path d="M66 30L78 36" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** كتاب مفتوح — للقراءة والقطعة */
export function DoodleBook({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M13 70C29 62 42 62 48 66.6C54 62 67 62 83 70C83 52 83 32 83 22C67 15.4 54 17.6 48 22.4C42 17.6 29 15.4 13 22C13 32 13 52 13 70Z" />
        <path d="M48 22.4C47.4 36 47.6 52 48 66.6" />
        <path d="M22 32C30 29.4 38 30.4 44 32.6" />
        <path d="M22 42C30 39.6 38 40.4 44 42.6" />
        <path d="M54 32.6C60 30.4 68 29.4 76 32" />
      </g>
      <g {...base(2.6)} className="text-cta">
        <path d="M60 20.6L60 34L65 30L70 34L70 19.4" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** طيارة ورق — للبداية والانطلاق */
export function DoodlePlane({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M14 44L84 18L62 80L47 57.4L14 44Z" />
        <path d="M84 18L47 57.4" />
        <path d="M47 57.4L45 70L53 62" />
      </g>
      <g {...base(2.4)} className="text-cta">
        <path d="M10 66C18 70 24 62 32 65" pathLength={1} className="draw-path" strokeDasharray="4 6" />
      </g>
    </svg>
  )
}

/** ورقة تقويم — للخطة والمواعيد */
export function DoodleCalendar({ className, strokeWidth }: DoodleProps) {
  return (
    <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
      <g {...base(strokeWidth)}>
        <path d="M17 24C35 21.6 61 24.6 79 22.6C80.4 42 79.6 62 80.2 80C61 82 35 79.6 18.4 81.6C16.6 62 17.4 42 17 24Z" />
        <path d="M17 38C40 35.6 60 39 80 36.6" />
        <path d="M32 16L32 28" />
        <path d="M64 16L64 28" />
        <path d="M28 50C33 49.6 37 50.4 41 49.8" />
        <path d="M52 50C57 49.6 61 50.4 65 49.8" />
        <path d="M28 64C33 63.6 37 64.4 41 63.8" />
      </g>
      <g {...base(2.4)} className="text-cta">
        <path d="M56 57.4C63 55.6 70 58 70.6 64C71.2 70 64.6 73.4 58.6 72C53 70.6 51.6 64 56 57.4Z" pathLength={1} className="draw-path" />
      </g>
    </svg>
  )
}

/** خط تحت العنوان بيرسم نفسه */
export function SketchUnderline({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 12" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path
        d="M3 8.4C28 3.6 58 10.6 117 5.2"
        {...base(2.4)}
        className="draw-path text-cta"
        pathLength={1}
      />
    </svg>
  )
}

/** دايرة حبر حوالين رقم — بترسم نفسها */
export function SketchCircle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path
        d="M60 6C88 4 112 14 111 30C110 46 86 55 59 54C30 53 7 45 8 29C9 13 33 7 60 6"
        {...base(2.2)}
        className="draw-path text-cta"
        pathLength={1}
      />
    </svg>
  )
}
