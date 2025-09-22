"use client"

import { useState, useEffect } from "react"
import { ArrowLeft, AlertTriangle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { USER_CREDENTIALS } from "@/lib/auth-data"

declare global {
  interface Window {
    CryptoJS: any
  }
}

interface LoginScreenProps {
  onLogin: (userProfile: any) => void
  cryptoReady: boolean
}

export function LoginScreen({ onLogin, cryptoReady }: LoginScreenProps) {
  const [time, setTime] = useState(new Date("2025-09-22T13:53:15Z"))
  const [selectedRole, setSelectedRole] = useState<any>(null)
  const [inputs, setInputs] = useState({ userId: "", password: "" })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = setInterval(() => setTime((prev) => new Date(prev.getTime() + 1000)), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLoginAttempt = () => {
    if (!cryptoReady) {
      setError("Security library not loaded yet. Please wait a moment.")
      return
    }

    const userProfile = USER_CREDENTIALS[selectedRole.id as keyof typeof USER_CREDENTIALS]
    const enteredPassword = inputs.password
    const salt = userProfile.salt
    const correctHash = userProfile.hashedPassword

    // Hash the entered password with the user's salt
    const enteredHash = window.CryptoJS.SHA256(enteredPassword + salt).toString()

    if (inputs.userId === userProfile.userId && enteredHash === correctHash) {
      onLogin(userProfile)
    } else {
      setError(`Invalid ID or Password for ${userProfile.name}.`)
    }
  }

  const userProfiles = Object.values(USER_CREDENTIALS)

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-orange-50 p-4 font-sans text-gray-800">
      <div className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <svg
              width="48"
              height="48"
              viewBox="0 0 160 160"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-12 w-12"
            >
              <circle cx="80" cy="80" r="80" fill="#003B70" />
              <path
                d="M37.1328 121.725V38.8203H61.0312V88.8932L99.9453 38.8203H127.133L81.7148 85.9375L129.574 121.725H99.6055L69.9648 88.5514V121.725H37.1328Z"
                fill="white"
              />
            </svg>
            <h1 className="text-5xl font-extrabold text-[#003B70] tracking-tight">MetroMind KMRL</h1>
          </div>
          <p className="text-lg font-medium text-gray-700">Intelligent Document Hub for Kochi Metro Rail Limited</p>
          <p className="text-sm text-gray-500 mt-2 font-mono">
            {time.toLocaleDateString("en-GB", { weekday: "long", year: "numeric", month: "long", day: "numeric" })} -{" "}
            {time.toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", second: "2-digit" })} IST
          </p>
        </div>

        {error && (
          <div className="max-w-xl mx-auto mb-8 p-4 bg-orange-100 text-orange-800 rounded-xl shadow-md flex items-center justify-center gap-3 text-base font-medium border-l-4 border-orange-500">
            <AlertTriangle className="w-6 h-6" />
            <span>{error}</span>
          </div>
        )}

        {!selectedRole ? (
          <div className="w-full max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Select Your Role</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {userProfiles.map((profile) => (
                <Card
                  key={profile.id}
                  className="cursor-pointer hover:shadow-2xl hover:border-blue-400 transition-all duration-300 transform hover:-translate-y-1"
                  onClick={() => setSelectedRole(profile)}
                >
                  <CardContent className="p-6 text-center flex flex-col items-center">
                    <div className={`p-4 rounded-full mb-4 ${profile.color} bg-opacity-10`}>
                      <profile.icon className={`w-12 h-12 ${profile.color}`} />
                    </div>
                    <h3 className="text-xl font-bold text-gray-900">{profile.name}</h3>
                    <p className="text-sm text-gray-500 mt-2">KMRL {profile.name}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        ) : (
          <Card className="w-full max-w-md mx-auto shadow-2xl bg-white/80 backdrop-blur-sm border border-gray-100">
            <CardContent className="p-8">
              <div className="flex items-center justify-between mb-6">
                <Button
                  variant="ghost"
                  onClick={() => setSelectedRole(null)}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-900"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span className="text-sm font-medium">Back</span>
                </Button>
                <div className="flex items-center gap-2">
                  <selectedRole.icon className={`w-6 h-6 ${selectedRole.color}`} />
                  <h2 className="text-xl font-bold">{selectedRole.name}</h2>
                </div>
              </div>

              <div className="space-y-4">
                <Input
                  type="text"
                  placeholder="User ID"
                  value={inputs.userId}
                  onChange={(e) => {
                    setInputs((p) => ({ ...p, userId: e.target.value }))
                    setError(null)
                  }}
                  className="focus:ring-2 focus:ring-[#003B70] focus:border-[#003B70]"
                />
                <Input
                  type="password"
                  placeholder="Password"
                  value={inputs.password}
                  onChange={(e) => {
                    setInputs((p) => ({ ...p, password: e.target.value }))
                    setError(null)
                  }}
                  className="focus:ring-2 focus:ring-[#003B70] focus:border-[#003B70]"
                />
              </div>

              <Button
                onClick={handleLoginAttempt}
                disabled={!cryptoReady}
                className="mt-6 w-full bg-gradient-to-r from-[#0063B1] to-cyan-600 hover:from-[#003B70] hover:to-cyan-800 disabled:opacity-50"
              >
                {cryptoReady ? `Login as ${selectedRole.name}` : "Loading Security..."}
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
