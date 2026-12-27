/**
 * ملصقات إياد — صور شفافة على ورق عاجي.
 * لو وصلت نسخة جديدة: استبدل الملف في src/assets/stickers/ بنفس الاسم وخلاص.
 */
import notebook from '../assets/stickers/notebook.webp'
import paperPen from '../assets/stickers/paper-pen.webp'
import paperStamp from '../assets/stickers/paper-stamp.webp'
import paperQuestions from '../assets/stickers/paper-questions.webp'
import calendar from '../assets/stickers/calendar.webp'
import refresh from '../assets/stickers/refresh.webp'
import indexBox from '../assets/stickers/index-box.webp'
import book from '../assets/stickers/book.webp'

const STICKERS = {
  notebook,
  paperPen,
  paperStamp,
  paperQuestions,
  calendar,
  refresh,
  indexBox,
  book,
}

export type StickerName = keyof typeof STICKERS

export function Sticker({
  name,
  className,
  alt = '',
}: {
  name: StickerName
  className?: string
  alt?: string
}) {
  return (
    <img
      src={STICKERS[name]}
      alt={alt}
      className={className}
      draggable={false}
      loading="lazy"
      decoding="async"
    />
  )
}
