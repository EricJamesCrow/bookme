import './globals.css'
import { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import Providers from '@/components/Providers'
import { Inter } from 'next/font/google'

const inter = Inter({
  weight: ['300', '400', '500', '700'],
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
          <h1>
            <Link href="/">
              <Image 
                src="/calendly-clone-logo.svg"
                alt="Calendly Clone Logo"
                width={150}
                height={150}
                priority={true}
                className='mx-auto mt-8'
              />
            </Link>
          </h1>
          {children}
        </Providers>
      </body>
    </html>
  )
}
