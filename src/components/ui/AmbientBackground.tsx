export default function AmbientBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden" aria-hidden>
      <div
        className="absolute -top-[20%] -left-[10%] w-[55%] h-[55%] rounded-full opacity-30 blur-[100px]"
        style={{ background: 'radial-gradient(circle, rgba(45, 212, 191, 0.35) 0%, transparent 70%)' }}
      />
      <div
        className="absolute top-[40%] -right-[15%] w-[45%] h-[50%] rounded-full opacity-20 blur-[90px]"
        style={{ background: 'radial-gradient(circle, rgba(56, 189, 248, 0.3) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-[10%] left-[30%] w-[40%] h-[35%] rounded-full opacity-15 blur-[80px]"
        style={{ background: 'radial-gradient(circle, rgba(129, 140, 248, 0.25) 0%, transparent 70%)' }}
      />
      <div
        className="absolute inset-0 opacity-[0.015]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
        }}
      />
    </div>
  )
}
