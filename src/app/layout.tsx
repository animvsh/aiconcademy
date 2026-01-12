import type { Metadata } from 'next'
import { Inter, JetBrains_Mono } from 'next/font/google'
import './globals.css'
import { Providers } from '@/components/providers'
import { Toaster } from '@/components/ui/toaster'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-jetbrains-mono',
})

export const metadata: Metadata = {
  title: 'AIConcademy - AI-Powered Adaptive Learning',
  description: 'Transform any text or topic into a personalized, interactive course with AI-powered adaptive learning.',
  keywords: ['learning', 'AI', 'education', 'adaptive learning', 'courses', 'skill graph'],
  authors: [{ name: 'AIConcademy Team' }],
  openGraph: {
    title: 'AIConcademy - AI-Powered Adaptive Learning',
    description: 'Transform any text or topic into a personalized, interactive course.',
    type: 'website',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} ${jetbrainsMono.variable} font-sans antialiased`}>
        <Providers>
          {children}
          <Toaster />
        </Providers>
      </body>
    </html>
  )
}
