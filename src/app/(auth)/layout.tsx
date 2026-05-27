import AmbientBackground from '@/components/ui/AmbientBackground'
import Link from 'next/link'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex bg-background">
      <AmbientBackground />

      <div className="hidden lg:flex lg:w-[42%] relative z-10 flex-col justify-between p-12 border-r border-border">
        <Link href="/" className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shadow-glow"
            style={{ background: 'var(--grad-iris)' }}
          >
            <span className="font-display font-bold text-primary-foreground">H</span>
          </div>
          <div>
            <p className="font-display font-semibold text-lg text-foreground">Human OS</p>
            <p className="text-xs text-muted-foreground">Life intelligence</p>
          </div>
        </Link>

        <div>
          <h1 className="font-display text-4xl font-semibold text-foreground leading-tight mb-4">
            Understand yourself at a <span className="text-gradient">systems level</span>
          </h1>
          <p className="text-muted-foreground text-sm leading-relaxed max-w-sm">
            Track emotions, energy, and focus. Get AI reflections that help you see patterns—not just data points.
          </p>
        </div>

        <p className="text-xs text-muted-foreground">
          Your data stays private. Built for self-awareness, not surveillance.
        </p>
      </div>

      <div className="flex-1 relative z-10 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-[400px]">
          <div className="lg:hidden flex items-center justify-center gap-3 mb-10">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center"
              style={{ background: 'var(--grad-iris)' }}
            >
              <span className="font-display font-bold text-sm text-primary-foreground">H</span>
            </div>
            <p className="font-display font-semibold text-lg text-foreground">Human OS</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
