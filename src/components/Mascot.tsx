/**
 * شخصيات إياد — بس اللي رسمها بإيده.
 * كل شخصية عندها خمس وضعيات: wave / think / celebrate / comfort / check.
 * عشان تضيف ملف جديد: حطّه في src/assets/stickers/ وسجّله في MASCOTS هنا، وخلاص.
 */
import mascotGirlWave from '../assets/stickers/mascot-girl-wave.webp'
import mascotGirlThink from '../assets/stickers/mascot-girl-think.webp'
import mascotGirlCelebrate from '../assets/stickers/mascot-girl-celebrate.webp'
import mascotGirlComfort from '../assets/stickers/mascot-girl-comfort.webp'
import mascotGirlCheck from '../assets/stickers/mascot-girl-check.webp'
import mascotBoyWave from '../assets/stickers/mascot-boy-wave.webp'
import mascotBoyThink from '../assets/stickers/mascot-boy-think.webp'
import mascotBoyCelebrate from '../assets/stickers/mascot-boy-celebrate.webp'
import mascotBoyComfort from '../assets/stickers/mascot-boy-comfort.webp'
import mascotBoyCheck from '../assets/stickers/mascot-boy-check.webp'
import tipGirlWave from '../assets/stickers/tip-girl-wave.webp'
import tipGirlThink from '../assets/stickers/tip-girl-think.webp'
import tipGirlCelebrate from '../assets/stickers/tip-girl-celebrate.webp'
import tipGirlComfort from '../assets/stickers/tip-girl-comfort.webp'
import tipGirlCheck from '../assets/stickers/tip-girl-check.webp'
import tipBoyWave from '../assets/stickers/tip-boy-wave.webp'
import tipBoyThink from '../assets/stickers/tip-boy-think.webp'
import tipBoyCelebrate from '../assets/stickers/tip-boy-celebrate.webp'
import tipBoyComfort from '../assets/stickers/tip-boy-comfort.webp'
import tipBoyCheck from '../assets/stickers/tip-boy-check.webp'

export const MASCOTS = {
  'mascot-girl-wave': mascotGirlWave,
  'mascot-girl-think': mascotGirlThink,
  'mascot-girl-celebrate': mascotGirlCelebrate,
  'mascot-girl-comfort': mascotGirlComfort,
  'mascot-girl-check': mascotGirlCheck,
  'mascot-boy-wave': mascotBoyWave,
  'mascot-boy-think': mascotBoyThink,
  'mascot-boy-celebrate': mascotBoyCelebrate,
  'mascot-boy-comfort': mascotBoyComfort,
  'mascot-boy-check': mascotBoyCheck,
  'tip-girl-wave': tipGirlWave,
  'tip-girl-think': tipGirlThink,
  'tip-girl-celebrate': tipGirlCelebrate,
  'tip-girl-comfort': tipGirlComfort,
  'tip-girl-check': tipGirlCheck,
  'tip-boy-wave': tipBoyWave,
  'tip-boy-think': tipBoyThink,
  'tip-boy-celebrate': tipBoyCelebrate,
  'tip-boy-comfort': tipBoyComfort,
  'tip-boy-check': tipBoyCheck,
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

/** تحية قصيرة على الرئيسية — بيسلّم بإيده، والرسمة + سطر واحد، مش أكتر */
export function MascotHello({ className }: { className?: string }) {
  return (
    <div className={['flex items-center gap-3', className || ''].join(' ')}>
      <Mascot name="mascot-girl-wave" className="h-20 sm:h-24" />
      <p className="t-body text-ink/85">{LINES.hello[0]}</p>
    </div>
  )
}

/** سطر النتيجة: بيحتفل مع الدرجة العالية، بيفكّر مع المتوسطة، ويهدّي مع الواطية */
export function MascotResult({ pct }: { pct: number }) {
  const high = pct >= 70
  const mid = pct >= 50 && pct < 70
  const name: MascotName = high
    ? 'mascot-boy-celebrate'
    : mid
      ? 'mascot-boy-think'
      : 'mascot-boy-comfort'
  return (
    <div className="flex items-center gap-3">
      <Mascot name={name} className="h-20 sm:h-24" />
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
