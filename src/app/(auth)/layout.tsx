import AmbientBackground from '@/components/ui/AmbientBackground'
import Link from 'next/link'
import Image from 'next/image'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex bg-background">
      <AmbientBackground />

      <div className="hidden lg:flex lg:w-[42%] relative z-10 flex-col justify-between p-12 border-r border-border">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center border border-border shadow-glow overflow-hidden">
            <Image src="/logo.png" alt="Zenith Logo" width={40} height={40} className="object-cover" />
          </div>
          <div>
            <p className="font-display font-semibold text-lg text-foreground">Zenith</p>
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
            <div className="w-10 h-10 rounded-2xl bg-black flex items-center justify-center border border-border shadow-glow overflow-hidden">
              <Image src="/logo.png" alt="Zenith Logo" width={40} height={40} className="object-cover" />
            </div>
            <p className="font-display font-semibold text-lg text-foreground">Zenith</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  )
}
