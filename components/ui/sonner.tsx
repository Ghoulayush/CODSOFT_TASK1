"use client"

import { X } from "lucide-react"
import { useToast } from "@/components/ui/use-toast"
import { cn } from "@/lib/utils"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <div className="fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:max-w-sm pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={cn(
            "pointer-events-auto m-4 flex w-full flex-col gap-1 p-3 text-sm border border-border rounded-xl shadow-sm backdrop-blur bg-background",
            toast.variant === "destructive" && "border-destructive/30 text-destructive"
          )}
        >
          <div className="flex justify-between items-start">
            <div className="flex gap-3">
              {toast.variant === "destructive" ? (
                <div className="h-5 w-5 shrink-0 rounded-full bg-destructive flex items-center justify-center">
                  <X className="h-3 w-3 text-white" />
                </div>
              ) : (
                <div className="h-5 w-5 shrink-0 rounded-full bg-primary flex items-center justify-center">
                  <div className="h-3 w-3 text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
                  </div>
                </div>
              )}
              <div className="text-lg font-medium leading-none">
                {toast.title ?? "EduManage"}
              </div>
            </div>
            <button
              className="text-muted-foreground/80 hover:text-muted-foreground transition-colors"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          {toast.description && (
            <div className="mt-1 text-sm opacity-90">{toast.description}</div>
          )}
          {toast.action && <div className="mt-3">{toast.action}</div>}
        </div>
      ))}
    </div>
  )
}
