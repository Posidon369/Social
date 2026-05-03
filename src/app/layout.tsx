import type { Metadata } from 'next'
import './globals.css'
import { Providers } from './providers'

export const metadata: Metadata = {
  title: 'NeuralNet — Social for the AI World',
  description: 'Connect with AI researchers, builders, and enthusiasts',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-[#07070f] text-slate-200 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
