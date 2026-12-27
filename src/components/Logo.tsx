export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="1" y="1" width="46" height="46" rx="4" fill="#243B64" />
      <path d="M12 15.5c4.2-1.7 8.4-1.4 12 1v18c-3.6-2.4-7.8-2.7-12-1v-18Z" fill="#FFFCF5" />
      <path d="M36 15.5c-4.2-1.7-8.4-1.4-12 1v18c3.6-2.4 7.8-2.7 12-1v-18Z" fill="#E9E1D2" />
      <path d="M24 16.5v18" stroke="#243B64" strokeWidth="1.4" opacity="0.55" />
      <path d="m29.5 31.5 3.2 3.4 6-7.4" stroke="#B64036" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={compact ? 34 : 40} />
      <div className="leading-tight">
        <div className="book-title text-[16px] font-bold tracking-tight">الامتحان</div>
        <div className="text-[10px] font-semibold text-muted">منصة المراجعة</div>
      </div>
    </div>
  )
}
