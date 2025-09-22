"use client"

import { useState } from "react"
import LoginPage from "@/components/login-page"
import DashboardApp from "@/components/dashboard-with-dark-mode"
import type { User } from "@/lib/auth"

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const handleLogin = (user: User) => {
    setCurrentUser(user)
  }

  const handleUserSwitch = (user: User) => {
    setCurrentUser(user)
  }

  const handleLogout = () => {
    setCurrentUser(null)
  }

  if (!currentUser) {
    return <LoginPage onLogin={handleLogin} />
  }

  return <DashboardApp currentUser={currentUser} onUserSwitch={handleUserSwitch} onLogout={handleLogout} />
}
