/**
 * شخصيات إياد — بس اللي رسمها بإيده.
 * عشان تضيف شخصية جديدة: حط الملف في src/assets/stickers/ وسجّله في MASCOTS هنا، وخلاص.
 */
import mascotGirl from '../assets/stickers/mascot-girl.webp'
import mascotBoy from '../assets/stickers/mascot-boy.webp'
import tipGirl from '../assets/stickers/tip-girl.webp'
import tipBoy from '../assets/stickers/tip-boy.webp'

export const MASCOTS = {
  girl: mascotGirl,
  boy: mascotBoy,
  'tip-girl': tipGirl,
  'tip-boy': tipBoy,
}

export type MascotName = keyof typeof MASCOTS

const LINES = {
  hello: [
    'أنا حبر. كل سؤال بتجاوبه بيرسم سطر في ورقتك.',
    'أهلًا بيك — نبدأ بورقة واحدة، والباقي ييجي.',
  ],
  high: ['برافو! الورقة دي تستاهل تتحط في برواز.'],
  mid: ['تمام كده. شوية تركيز كمان والورقة تكمل.'],
  low: ['الغلط هو الطريق اللي بيوصّل للفهم. راجع الأخطاء دي وارجع تاني.'],
}

export function Mascot({ name, className }: { name: MascotName; className?: string }) {
  return (
    <img
      src={MASCOTS[name]}
      alt=""
      className={['w-auto shrink-0', className || ''].join(' ')}
      draggable={false}
      decoding="async"
    />
  )
}

/** تحية قصيرة على الرئيسية — الرسمة + سطر واحد، مش أكتر */
export function MascotHello({ className }: { className?: string }) {
  return (
    <div className={['flex items-center gap-3', className || ''].join(' ')}>
      <Mascot name="girl" className="h-20 sm:h-24" />
      <p className="t-body text-ink/85">{LINES.hello[0]}</p>
    </div>
  )
}

/** سطر النتيجة: بيحتفل مع الدرجة العالية ويهدّي مع الواطية */
export function MascotResult({ pct }: { pct: number }) {
  const high = pct >= 70
  const mid = pct >= 50 && pct < 70
  return (
    <div className="flex items-center gap-3">
      <Mascot name="boy" className="h-20 sm:h-24" />
      <p className="t-body text-ink/85">{high ? LINES.high[0] : mid ? LINES.mid[0] : LINES.low[0]}</p>
    </div>
  )
}

/** نصائح إياد — بتتغيّر كل يوم، واحدة كل مرة، بالنص الحرفي */
export const TIPS = [
  'اللي غلطته وشافها أحسن من اللي صحّ وما راجعهوش.',
  'متذاكرش لحد ما تحس إنك خلصت، ذاكر لحد ما تفهم.',
  'سؤال صعب مش هيفضل صعب لو قعدت معاه خمس دقايق.',
  'المراجعة مش إعادة قراءة، المراجعة إنك تسأل نفسك.',
  'خد بريك عشر دقايق، دماغك بتحفظ وانت مش قاعد.',
  'الورقة اللي فيها ٧٦٪ فيها ٢٤ سؤال انت عارفهم. ابدأ منهم.',
  'اكتب اللي فهمته بإيدك، لو قدرت تشرحه يبقى فهمته.',
  'مفيش درجة بتتغير بعد التسليم، بس الدرجة الجاية لسه في إيدك.',
]

export function tipOfTheDay(seed = Date.now()) {
  return TIPS[Math.floor(seed / 86400000) % TIPS.length]
}

/** سطر نصيحة + الشخصية بتاعته — الرسمة جنب النص، مش فوقه */
export function TipStrip({ who, seed }: { who: MascotName; seed?: number }) {
  return (
    <div className="card flex items-center gap-3 !p-3.5 sm:!p-4">
      <Mascot name={who} className="h-16 sm:h-20" />
      <p className="text-[12.5px] leading-6 text-ink/85">{tipOfTheDay(seed)}</p>
    </div>
  )
}
