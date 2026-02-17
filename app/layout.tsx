import type { Metadata } from 'next'
import { Geist, Geist_Mono } from 'next/font/google'

import './globals.css'
import { WorkflowProvider } from '@/context/WorkflowContext'
import { Sidebar } from '@/components/Sidebar'

const _geist = Geist({ subsets: ['latin'] })
const _geistMono = Geist_Mono({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: 'StepWise',
  description: 'Create and execute text processing workflows',
  generator: 'v0.app',
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <WorkflowProvider>
          <div className="flex h-screen">
            <Sidebar />
            <main className="flex-1 ml-64 overflow-auto bg-background">
              {children}
            </main>
          </div>
        </WorkflowProvider>
      </body>
    </html>
  )
}
