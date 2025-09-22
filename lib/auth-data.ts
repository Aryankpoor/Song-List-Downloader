import { Users, Shield, DollarSign } from "lucide-react"

export const USER_CREDENTIALS = {
  executive: {
    id: "executive",
    name: "Executive Management",
    icon: Users,
    color: "text-orange-500",
    userId: "KMRL-EXEC",
    salt: "1a2b3c4d5e6f7g8h",
    hashedPassword: "", // Will be generated dynamically
  },
  safety: {
    id: "safety",
    name: "Safety Officer",
    icon: Shield,
    color: "text-green-600",
    userId: "KMRL-SAFETY",
    salt: "i9j0k1l2m3n4o5p6",
    hashedPassword: "", // Will be generated
  },
  finance: {
    id: "finance",
    name: "Finance Officer",
    icon: DollarSign,
    color: "text-blue-500",
    userId: "KMRL-FIN",
    salt: "q7r8s9t0u1v2w3x4",
    hashedPassword: "", // Will be generated
  },
}
