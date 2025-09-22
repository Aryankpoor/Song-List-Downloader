"use client"

import { LayoutDashboard, FileText, BarChart2, LogOut } from "lucide-react"
import { Button } from "@/components/ui/button"

interface SidebarProps {
  currentPage: string
  setCurrentPage: (page: string) => void
  user: any
  onLogout: () => void
}

export function Sidebar({ currentPage, setCurrentPage, user, onLogout }: SidebarProps) {
  const navItems = [
    { href: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "documents", label: "Documents", icon: FileText },
    { href: "reports", label: "Analytics", icon: BarChart2 },
  ]

  return (
    <aside className="w-64 flex-shrink-0 bg-gradient-to-b from-[#003B70] to-[#0063B1] text-white flex flex-col shadow-xl">
      <div className="h-20 flex items-center justify-center px-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <svg
            width="48"
            height="48"
            viewBox="0 0 160 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="h-10 w-10"
          >
            <circle cx="80" cy="80" r="80" fill="#fff" />
            <path
              d="M37.1328 121.725V38.8203H61.0312V88.8932L99.9453 38.8203H127.133L81.7148 85.9375L129.574 121.725H99.6055L69.9648 88.5514V121.725H37.1328Z"
              fill="#003B70"
            />
          </svg>
          <span className="text-2xl font-extrabold tracking-wider">MetroMind</span>
        </div>
      </div>

      <nav className="flex-1 px-4 py-6 space-y-2">
        {navItems.map((item) => (
          <Button
            key={item.label}
            variant="ghost"
            onClick={() => setCurrentPage(item.href)}
            className={`w-full justify-start gap-4 text-gray-200 hover:bg-white/20 hover:text-white transition-all duration-200 transform hover:scale-105 ${
              currentPage === item.href ? "bg-white/20 text-white font-semibold shadow-inner" : ""
            }`}
          >
            <item.icon className="w-5 h-5" />
            <span>{item.label}</span>
          </Button>
        ))}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-4">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center bg-white/10 ${user.color} bg-opacity-20`}
          >
            <user.icon className="w-7 h-7 text-white" />
          </div>
          <div>
            <p className="font-semibold text-white">{user.name}</p>
            <p className="text-xs text-gray-300">KMRL User</p>
          </div>
        </div>
        <Button
          onClick={onLogout}
          variant="ghost"
          className="w-full justify-center gap-2 bg-white/10 text-white hover:bg-white/20"
        >
          <LogOut className="w-4 h-4" />
          <span>Logout</span>
        </Button>
      </div>
    </aside>
  )
}
