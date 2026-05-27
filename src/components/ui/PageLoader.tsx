import { Loader2 } from 'lucide-react'

/** Branded loader — not a gray skeleton */
export default function PageLoader({ label = 'Loading...' }: { label?: string }) {
  return (
    <div className="page-shell flex flex-col items-center justify-center min-h-[50vh] gap-4">
      <div
        className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-glow"
        style={{ background: 'var(--grad-iris)' }}
      >
        <Loader2 size={22} className="animate-spin text-primary-foreground" />
      </div>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  )
}
