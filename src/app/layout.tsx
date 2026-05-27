import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Human OS — Life Intelligence System',
  description: 'A behavioral intelligence system and life operating system that helps you understand your emotions, focus, energy, and patterns.',
  keywords: ['life OS', 'emotional intelligence', 'behavioral analytics', 'mental health', 'productivity'],
  openGraph: {
    title: 'Human OS — Life Intelligence System',
    description: 'Your intelligent life companion. Understand yourself at a systems level.',
    type: 'website',
  },
}

const criticalCss = `
  html, body {
    background-color: #080c14;
    color: #e8edf5;
    margin: 0;
    min-height: 100%;
  }
`

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <head>
        <style dangerouslySetInnerHTML={{ __html: criticalCss }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased min-h-screen bg-background text-foreground overflow-x-hidden font-sans">
        {children}
      </body>
    </html>
  )
}
