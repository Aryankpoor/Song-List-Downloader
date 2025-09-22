export interface User {
  id: string
  name: string
  username: string
  password: string
  role: "executive_management" | "finance_officer" | "safety_officer"
  department: string
  icon: any
  color: string
}

export const USERS: User[] = [
  {
    id: "aryan_kapoor",
    name: "Aryan Kapoor",
    username: "aryan_kapoor",
    password: "1234",
    role: "executive_management",
    department: "Executive Management",
    icon: "Users",
    color: "text-orange-500",
  },
  {
    id: "mahika_vyas",
    name: "Mahika Vyas",
    username: "mahika_vyas",
    password: "5678",
    role: "finance_officer",
    department: "Finance & Procurement",
    icon: "DollarSign",
    color: "text-green-600",
  },
  {
    id: "kritika_kumari",
    name: "Kritika Kumari",
    username: "kritika_kumari",
    password: "9810",
    role: "safety_officer",
    department: "Safety & Compliance",
    icon: "Shield",
    color: "text-blue-600",
  },
]

export const validateLogin = (username: string, password: string, selectedRole: string) => {
  const user = USERS.find((u) => u.username === username && u.password === password)

  if (!user) {
    return { success: false, error: "Error: Invalid Details" }
  }

  // Check if user's role matches the selected position with specific error messages
  if (user.role !== selectedRole) {
    const roleErrorMessages = {
      executive_management: "Not an Executive Manager",
      finance_officer: "Not a Finance Officer",
      safety_officer: "Not a Safety Officer",
    }
    return {
      success: false,
      error: roleErrorMessages[selectedRole as keyof typeof roleErrorMessages] || "Role mismatch",
    }
  }

  return { success: true, user }
}

export const getRoleDisplayName = (role: string) => {
  const roleNames = {
    executive_management: "Executive Management",
    finance_officer: "Finance Officer",
    safety_officer: "Safety Officer",
  }
  return roleNames[role as keyof typeof roleNames] || role
}
