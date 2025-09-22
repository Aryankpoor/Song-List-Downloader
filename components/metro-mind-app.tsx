"use client"

import { useState, useEffect } from "react"
import { LoginScreen } from "@/components/auth/login-screen"
import { MainApplication } from "@/components/main-application"
import { USER_CREDENTIALS } from "@/lib/auth-data"

declare global {
  interface Window {
    CryptoJS: any
  }
}

export function MetroMindApp() {
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [cryptoReady, setCryptoReady] = useState(false)

  useEffect(() => {
    // Load crypto-js for password hashing
    const script = document.createElement("script")
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js"
    script.async = true
    script.onload = () => {
      // Pre-hash the passwords once the library is loaded
      USER_CREDENTIALS.executive.hashedPassword = window.CryptoJS.SHA256(
        "Exec2025!@" + USER_CREDENTIALS.executive.salt,
      ).toString()
      USER_CREDENTIALS.safety.hashedPassword = window.CryptoJS.SHA256(
        "Safety2025!@" + USER_CREDENTIALS.safety.salt,
      ).toString()
      USER_CREDENTIALS.finance.hashedPassword = window.CryptoJS.SHA256(
        "Finance2025!@" + USER_CREDENTIALS.finance.salt,
      ).toString()
      setCryptoReady(true)
    }
    document.body.appendChild(script)

    return () => {
      if (document.body.contains(script)) {
        document.body.removeChild(script)
      }
    }
  }, [])

  const handleLogin = (userProfile: any) => setLoggedInUser(userProfile)
  const handleLogout = () => setLoggedInUser(null)

  if (!loggedInUser) {
    return <LoginScreen onLogin={handleLogin} cryptoReady={cryptoReady} />
  }

  return <MainApplication user={loggedInUser} onLogout={handleLogout} />
}
