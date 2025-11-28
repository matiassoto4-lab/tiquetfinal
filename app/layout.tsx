import type React from "react"
import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "@/lib/auth-context"
import { TicketProvider } from "@/lib/ticket-context"

const inter = Inter({ subsets: ["latin"] })

export const metadata: Metadata = {
  title: "Consúltenos - Sistema de Gestión de Tiques",
  description: "Sistema de gestión de tiques de atención al cliente",
    generator: 'v0.app'
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="es">
      <body className={inter.className}>
        <AuthProvider>
          <TicketProvider>{children}</TicketProvider>
        </AuthProvider>
      </body>
    </html>
  )
}
