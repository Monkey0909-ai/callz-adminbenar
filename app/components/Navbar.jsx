"use client"

import { useRouter } from "next/navigation"
import useSWR from "swr"
import { Menu, LogOut, UserCircle2 } from "lucide-react"

const fetcher = (url) => fetch(url).then((r) => r.json())

export default function Navbar({ onMenuClick }) {
  const router = useRouter()
  const { data } = useSWR("/api/auth/admin/me", fetcher)
  const admin = data?.admin

  async function handleLogout() {
    await fetch("/api/auth/admin/logout", { method: "POST" })
    router.push("/login")
    router.refresh()
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-border bg-card/80 px-4 backdrop-blur lg:px-6">
      <button
        onClick={onMenuClick}
        className="rounded-lg p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground lg:hidden"
        aria-label="Buka menu"
      >
        <Menu className="size-5" />
      </button>

      <div className="hidden lg:block" />

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 rounded-full bg-secondary py-1.5 pl-1.5 pr-3">
          <UserCircle2 className="size-7 text-primary" />
          <div className="leading-tight">
            <p className="text-sm font-medium text-foreground">
              {admin?.name || "Admin"}
            </p>
            <p className="text-xs text-muted-foreground">{admin?.email || ""}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition hover:bg-secondary"
        >
          <LogOut className="size-4" />
          <span className="hidden sm:inline">Keluar</span>
        </button>
      </div>
    </header>
  )
}
