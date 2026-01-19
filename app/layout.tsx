import './globals.css'
import { ReactNode } from 'react'

export const metadata = {
  title: 'Diesel Dispenser System',
  description: 'Smart RFID-based diesel dispensing system',
}

export default function RootLayout({
  children,
}: {
  children: ReactNode
}) {
  return (
    <html lang="en">
      <body className="min-h-screen relative overflow-x-hidden">
        <div className="fixed inset-0 grid-overlay pointer-events-none" />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  )
}