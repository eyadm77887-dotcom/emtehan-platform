export function Logo({ size = 40 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="logoGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop stopColor="#243B64" />
          <stop offset="1" stopColor="#B64036" />
        </linearGradient>
        <linearGradient id="logoGrad2" x1="8" y1="10" x2="40" y2="40" gradientUnits="userSpaceOnUse">
          <stop stopColor="#243B64" stopOpacity="0.9" />
          <stop offset="1" stopColor="#B64036" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="44" height="44" rx="13" fill="url(#logoGrad)" opacity="0.08" />
      <rect x="2.75" y="2.75" width="42.5" height="42.5" rx="12.5" stroke="#243B64" strokeWidth="1.5" opacity="0.6" />
      <path d="M11 15.5c4.6-1.9 9.2-1.6 13 1v19c-3.8-2.6-8.4-2.9-13-1v-19Z" fill="url(#logoGrad)" opacity="0.95" />
      <path d="M37 15.5c-4.6-1.9-9.2-1.6-13 1v19c3.8-2.6 8.4-2.9 13-1v-19Z" fill="url(#logoGrad2)" opacity="0.9" />
      <path d="M24 16.5v19" stroke="rgb(var(--c-bg))" strokeWidth="1.6" opacity="0.55" />
      <path d="m29.5 31.5 3.2 3.4 6-7.4" stroke="#FFFCF5" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function Wordmark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <Logo size={compact ? 34 : 40} />
      <div className="leading-tight">
        <div className="text-[15px] font-extrabold tracking-tight">الامتحان</div>
        <div className="text-[10px] font-semibold text-muted">منصة المراجعة</div>
      </div>
    </div>
  )
}
