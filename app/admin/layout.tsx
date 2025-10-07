import type React from "react"
import { AdminNav } from "@/components/admin/admin-nav"

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background ">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 sm:h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2 sm:gap-4 lg:gap-6 w-full overflow-hidden">
            <h1 className="text-base sm:text-lg lg:text-xl font-bold whitespace-nowrap flex-shrink-0 px-6">
              Sistema de Locação
            </h1>
            <div className="flex-1 overflow-x-auto">
              <AdminNav />
            </div>
          </div>
        </div>
      </header>
      <main className="container py-4 sm:py-6 px-4 sm:px-6">{children}</main>
    </div>
  )
}
