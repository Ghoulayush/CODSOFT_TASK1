"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useState } from "react"
import {
  Bell,
  HelpCircle,
  Sun,
  Moon,
  LogOut,
  Settings,
} from "lucide-react"
import { useTheme } from "next-themes"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

export default function Header() {
  const pathname = usePathname()
  const router = useRouter()
  const { setTheme, theme } = useTheme()
  const [signingOut, setSigningOut] = useState(false)

  const isAuthRoute = pathname.includes('/login') || pathname.includes('/register')

  async function handleSignOut() {
    if (signingOut) return
    setSigningOut(true)
    try {
      await fetch("/api/auth/logout", { method: "POST" })
    } finally {
      router.replace("/login")
      router.refresh()
    }
  }

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center gap-4 border-b border-border bg-background/80 backdrop-blur-md px-4">
      {!isAuthRoute && (
        <>
          <button className="-ml-1 flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors" aria-label="Open sidebar">
            <span className="relative inline-block h-[5px] w-[24px] rounded-full bg-primary">
              <span className="absolute inset-0 flex items-center">
                <span className="h-[5px] w-[12px] rounded-full bg-white translate-x-[-6px]" />
                <span className="h-[5px] w-[12px] rounded-full bg-white translate-x-[6px]" />
              </span>
            </span>
          </button>
          <Link href="/" className="mr-6 text-xl font-bold text-primary tracking-tight">EduManage</Link>
        </>
      )}

      <div className="flex-1 flex items-center justify-end gap-3">
        {isAuthRoute ? (
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">← Back to home</Link>
        ) : (
          <>
            <button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className="p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-5 w-5" />
              ) : (
                <Moon className="h-5 w-5" />
              )}
            </button>
            <button className="relative p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors" aria-label="Notifications">
              <Bell className="h-5 w-5" />
              <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-destructive ring-2 ring-background" />
            </button>
            <button className="p-1 text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors" aria-label="Help">
              <HelpCircle className="h-5 w-5" />
            </button>
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 px-3 py-1.5 rounded-md text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors border border-transparent hover:border-border">
                Profile
                <span className="ml-1 h-4 w-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" sideOffset={12} className="w-56">
                <DropdownMenuItem asChild>
                  <Link href="/account" className="flex items-center gap-2 cursor-pointer">
                    <Settings className="h-4 w-4" />
                    Account settings
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onSelect={(event) => {
                    event.preventDefault()
                    handleSignOut()
                  }}
                  disabled={signingOut}
                  className="flex items-center gap-2 cursor-pointer text-destructive focus:text-destructive"
                >
                  <LogOut className="h-4 w-4" />
                  {signingOut ? "Signing out…" : "Sign out"}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </>
        )}
      </div>
    </header>
  )
}
