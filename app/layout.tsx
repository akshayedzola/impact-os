import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'react-hot-toast'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'ImpactOS — AI-Powered MIS Design for Nonprofits',
  description: 'Go from programme description to complete MIS blueprint in 30 minutes instead of 3 months.',
  icons: {
    icon: '/favicon.ico',
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: '#363636',
              color: '#fff',
            },
            success: {
              style: {
                background: '#148F77',
              },
            },
            error: {
              style: {
                background: '#e74c3c',
              },
            },
          }}
        />
      </body>
    </html>
  )
}
