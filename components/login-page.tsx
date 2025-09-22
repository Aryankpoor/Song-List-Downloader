"use client"

import { useState, useEffect } from "react"
import { Users, Shield, DollarSign, ArrowLeft, AlertTriangle, Train } from "lucide-react"
import { validateLogin, type User } from "@/lib/auth"

interface LoginPageProps {
  onLogin: (user: User) => void
}

const ROLE_OPTIONS = [
  {
    id: "executive_management",
    name: "Executive Management",
    icon: Users,
    color: "text-orange-500",
    description: "Strategic oversight and decision making",
  },
  {
    id: "finance_officer",
    name: "Finance Officer",
    icon: DollarSign,
    color: "text-green-600",
    description: "Financial management and procurement",
  },
  {
    id: "safety_officer",
    name: "Safety Officer",
    icon: Shield,
    color: "text-blue-600",
    description: "Safety compliance and protocols",
  },
]

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [currentTime, setCurrentTime] = useState(new Date())
  const [selectedRole, setSelectedRole] = useState<string | null>(null)
  const [credentials, setCredentials] = useState({ username: "", password: "" })
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date())
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLogin = () => {
    if (!selectedRole) return

    const result = validateLogin(credentials.username, credentials.password, selectedRole)

    if (result.success && result.user) {
      onLogin(result.user)
    } else {
      setError(result.error || "Login failed")
    }
  }

  const selectedRoleData = ROLE_OPTIONS.find((role) => role.id === selectedRole)

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-indigo-50 to-orange-50 p-4 font-sans text-gray-800">
      <div className="w-full max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-4 mb-4">
            <Train className="h-12 w-12 text-[#003B70]" />
            <h1 className="text-5xl font-extrabold text-[#003B70] tracking-tight">MetroMind KMRL</h1>
          </div>
          <p className="text-lg font-medium text-gray-700">Intelligent Document Hub for Kochi Metro Rail Limited</p>
          <p className="text-sm text-gray-500 mt-2 font-mono">
            {currentTime.toLocaleDateString("en-GB", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}{" "}
            -{" "}
            {currentTime.toLocaleTimeString("en-US", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}{" "}
            IST
          </p>
        </div>

        {error && (
          <div className="max-w-xl mx-auto mb-8 p-4 bg-red-100 text-red-800 rounded-xl shadow-md flex items-center justify-center gap-3 text-base font-medium border-l-4 border-red-500">
            <AlertTriangle className="w-6 h-6" />
            <span>{error}</span>
          </div>
        )}

        {!selectedRole ? (
          <div className="w-full max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">Select Your Role</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {ROLE_OPTIONS.map((role) => (
                <button
                  key={role.id}
                  onClick={() => setSelectedRole(role.id)}
                  className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 text-center flex flex-col items-center hover:shadow-2xl hover:border-blue-400 transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className={`p-4 rounded-full mb-4 ${role.color} bg-opacity-10`}>
                    <role.icon className={`w-12 h-12 ${role.color}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{role.name}</h3>
                  <p className="text-sm text-gray-500 mt-2">{role.description}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md mx-auto p-8 rounded-2xl shadow-2xl bg-white/80 backdrop-blur-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => {
                  setSelectedRole(null)
                  setError(null)
                  setCredentials({ username: "", password: "" })
                }}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back</span>
              </button>
              <div className="flex items-center gap-2">
                {selectedRoleData && (
                  <>
                    <selectedRoleData.icon className={`w-6 h-6 ${selectedRoleData.color}`} />
                    <h2 className="text-xl font-bold">{selectedRoleData.name}</h2>
                  </>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <input
                type="text"
                placeholder="Username"
                value={credentials.username}
                onChange={(e) => {
                  setCredentials((prev) => ({ ...prev, username: e.target.value }))
                  setError(null)
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#003B70] focus:border-[#003B70] transition-colors"
              />
              <input
                type="password"
                placeholder="Password"
                value={credentials.password}
                onChange={(e) => {
                  setCredentials((prev) => ({ ...prev, password: e.target.value }))
                  setError(null)
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#003B70] focus:border-[#003B70] transition-colors"
              />
            </div>

            <button
              onClick={handleLogin}
              className="mt-6 w-full bg-gradient-to-r from-[#0063B1] to-cyan-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:from-[#003B70] hover:to-cyan-800 transition-all duration-300"
            >
              Login as {selectedRoleData?.name}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
