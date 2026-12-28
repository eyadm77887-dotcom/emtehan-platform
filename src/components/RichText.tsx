import { Fragment } from 'react'

/**
 * نص السؤال مع دعم الخطوط التوضيحية:
 *   [[...]]  خط تحت الكلمة (أعرب ما تحته خط)
 *   {{...}}  خط فوق الكلمة (أعرب ما فوق الخط)
 * العلامات لا تظهر للمستخدم، والكلمات نفسها تُطبع كما في الكتاب.
 */
const RE = /(\[\[[^\]]*\]\]|\{\{[^}]*\}\})/g

export function RichText({ text }: { text: string }) {
  if (!text) return null
  const parts = text.split(RE)
  return (
    <>
      {parts.map((part, i) => {
        if (part.startsWith('[[') && part.endsWith(']]')) {
          return (
            <span key={i} className="q-underline">
              {part.slice(2, -2)}
            </span>
          )
        }
        if (part.startsWith('{{') && part.endsWith('}}')) {
          return (
            <span key={i} className="q-overline">
              {part.slice(2, -2)}
            </span>
          )
        }
        return <Fragment key={i}>{part}</Fragment>
      })}
    </>
  )
}
