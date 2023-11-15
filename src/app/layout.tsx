import './globals.css'
import { Metadata } from 'next'
import Providers from '@/components/Providers'
import { Manrope } from 'next/font/google'
// import { AxiomWebVitals } from 'next-axiom';

// layout
import Header from '@/components/layout/header'

const manrope = Manrope({
  weight: ['300', '400', '500', '600', '700'],
  style: ['normal'],
  subsets: ['latin'],
})

export const metadata: Metadata  = {
  title: 'Book Me',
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
      <body className={`${manrope.className} text-sm`}>
        {/* <AxiomWebVitals /> */}
        <Providers>
          <Header />
          {children}
        </Providers>
      </body>
    </html>
  )
}
