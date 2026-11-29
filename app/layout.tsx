import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { ToastProvider } from '@/components/ui/toast'
import { LayoutWrapper } from '@/components/layout/LayoutWrapper'
import { QueryProvider } from '@/components/providers/QueryProvider'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'KasirWeb - Aplikasi Kasir Web',
  description: 'Sistem kasir modern mirip Moka untuk UMKM dan retail',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="id" className="h-full">
      <body className={`${inter.variable} font-sans antialiased bg-gray-50 text-gray-900 h-full`}>
        <ToastProvider>
          <QueryProvider>
            <div className="flex flex-col h-full">
              <LayoutWrapper>{children}</LayoutWrapper>
            </div>
          </QueryProvider>
        </ToastProvider>
      </body>
    </html>
  )
}
