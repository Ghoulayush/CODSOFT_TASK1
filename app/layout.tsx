import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/providers"

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" })

export const metadata: Metadata = {
  title: "EduManage — Student Management Platform",
  description: "Centralized platform for managing students, teachers, attendance, examinations, fees, and academic records.",
  keywords: ["student management", "education", "school management", "academic records"],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className="h-full" suppressHydrationWarning>
      <body className={`${inter.variable} h-full antialiased font-sans text-foreground bg-background`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
