const AR_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩']

export function ar(value: number | string): string {
  return String(value).replace(/\d/g, (d) => AR_DIGITS[Number(d)])
}

// عزل ثنائي الاتجاه: أي تعبير رقمي مركّب (كسر، نسبة، وقت) بيتقفل بين LRI..PDI
// عشان ترتيب الأرقام ما يتقلبش في سياق عربي RTL.
const LRI = '\u2066'
const PDI = '\u2069'

export function isolate(text: string): string {
  return LRI + text + PDI
}

// علامة LRM قبل وبعد الشرطة المائلة: من غيرها القاعدة N1 في خوارزمية الاتجاه
// بتعتبر الشرطة بين رقمين عربيين حرفًا يمينيًا، فالرقم الأول بيتحطّ على اليمين.
const LRM = '\u200E'

export function frac(a: number | string, b: number | string, sep = ' / '): string {
  return isolate(ar(a) + LRM + sep + LRM + ar(b))
}

// النسب المئوية بأرقام لاتينية: في خط Changa بيصعب التمييز بين ٥ و٠ على شاشة الموبايل،
// فـ«٥٥٪» كانت بتتقرا «٠٠٪». الأرقام اللاتينية بتشيل اللبس تمامًا.
export function pct(value: number): string {
  return isolate(Math.round(value) + '٪')
}

export function arPct(value: number): string {
  return pct(value)
}

export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(sec).padStart(2, '0')
  return isolate(h > 0 ? h + ':' + mm + ':' + ss : mm + ':' + ss)
}

const AR_MONTHS = [
  'يناير',
  'فبراير',
  'مارس',
  'أبريل',
  'مايو',
  'يونيو',
  'يوليو',
  'أغسطس',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
]

export function formatDate(ts: number): string {
  const d = new Date(ts)
  return ar(d.getDate()) + ' ' + AR_MONTHS[d.getMonth()] + ' ' + ar(d.getFullYear())
}

export function formatDateTime(ts: number): string {
  const d = new Date(ts)
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = String(d.getMinutes()).padStart(2, '0')
  return formatDate(ts) + ' — ' + isolate(ar(hh + ':' + mm))
}

export function formatDayKey(key: string): string {
  const [y, m, d] = key.split('-').map(Number)
  return ar(d) + ' ' + AR_MONTHS[(m ?? 1) - 1]
}

export function formatNumber(value: number): string {
  return ar(Math.round(value).toLocaleString('en-US'))
}

export function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v))
}

export function shuffle<T>(items: T[]): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}
