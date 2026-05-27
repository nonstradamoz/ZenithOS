import Sidebar from '@/components/navigation/Sidebar'
import MobileNav from '@/components/navigation/MobileNav'
import AmbientBackground from '@/components/ui/AmbientBackground'

/** Auth is enforced in src/proxy.ts — keep this layout sync so shell + CSS render immediately */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative min-h-screen flex overflow-hidden bg-background text-foreground">
      <AmbientBackground />

      <div className="hidden md:flex h-screen sticky top-0 z-20 shrink-0">
        <Sidebar />
      </div>

      <main className="flex-1 relative z-10 min-h-screen overflow-y-auto pb-24 md:pb-0">
        {children}
      </main>

      <MobileNav />
    </div>
  )
}
