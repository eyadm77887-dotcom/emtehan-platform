import { MessageCircle } from 'lucide-react'
import { CONTACT_URL } from '../config'
import { cn } from './ui'

/**
 * رابط التواصل مع صاحب المنصة.
 * بيقرا الرابط من CONTACT_URL في src/config.ts، ولو فاضي مش بيرسم أي حاجة.
 */
export function ContactLink({ variant = 'footer' }: { variant?: 'footer' | 'icon' }) {
  if (!CONTACT_URL) return null

  const isMail = CONTACT_URL.startsWith('mailto:')

  if (variant === 'icon') {
    return (
      <a
        href={CONTACT_URL}
        target="_blank"
        rel="noreferrer noopener"
        aria-label="تواصل مع صاحب المنصة"
        title="تواصل مع صاحب المنصة"
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line/70 bg-surface2/40 text-muted transition hover:border-accent/40 hover:text-accent"
      >
        <MessageCircle size={16} />
      </a>
    )
  }

  return (
    <a
      href={CONTACT_URL}
      target="_blank"
      rel="noreferrer noopener"
      aria-label="تواصل مع صاحب المنصة"
      title="تواصل مع صاحب المنصة"
      className={cn(
        'inline-flex items-center gap-1 rounded-full border border-line/70 px-2 py-0.5',
        'text-[10px] font-bold text-muted transition hover:border-accent/40 hover:text-accent',
      )}
    >
      <MessageCircle size={12} />
      {isMail ? 'راسل صاحب المنصة' : 'تواصل مع صاحب المنصة'}
    </a>
  )
}
