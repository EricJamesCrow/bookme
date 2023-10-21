import './globals.css'
import { Metadata } from 'next'
import Providers from '@/components/Providers'
import { Inter } from 'next/font/google'

// layout
import Header from '@/components/layout/header'

const inter = Inter({
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal'],
  subsets: ['latin'],
})

export const metadata: Metadata  = {
  title: 'Calendly Clone',
  description: '',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <body className={`${inter.className} text-sm`}>
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  )
}
