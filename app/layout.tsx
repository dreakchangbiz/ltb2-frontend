import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'LTB2 - Last Time Buy Calculator',
  description: 'AI-driven forecasting and newsvendor calculation for Spare Parts LTB',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">
        {children}
      </body>
    </html>
  )
}
