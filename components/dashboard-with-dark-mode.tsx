"use client"

import React, { useState, useEffect, createContext, useContext, useMemo } from "react"
import {
  LayoutDashboard,
  FileText,
  BarChart3,
  Settings,
  Train,
  Calendar,
  ExternalLink,
  Clock,
  AlertTriangle,
  Shield,
  DollarSign,
  Wrench,
  ChevronDown,
  Moon,
  Sun,
  LogOut,
  PlusCircle,
  Globe,
} from "lucide-react"
import type { User as AuthUser } from "@/lib/auth"

// Theme Context
interface ThemeContextType {
  isDark: boolean
  toggleTheme: () => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDark, setIsDark] = useState(false)

  useEffect(() => {
    // Check for saved theme preference or default to light mode
    const savedTheme = localStorage.getItem("theme")
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches

    if (savedTheme === "dark" || (!savedTheme && prefersDark)) {
      setIsDark(true)
      document.documentElement.classList.add("dark")
    }
  }, [])

  const toggleTheme = () => {
    setIsDark(!isDark)
    if (!isDark) {
      document.documentElement.classList.add("dark")
      localStorage.setItem("theme", "dark")
    } else {
      document.documentElement.classList.remove("dark")
      localStorage.setItem("theme", "light")
    }
  }

  return <ThemeContext.Provider value={{ isDark, toggleTheme }}>{children}</ThemeContext.Provider>
}

function useTheme() {
  const context = useContext(ThemeContext)
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

// Document interfaces and data
interface Document {
  id: string
  title: string
  summary: string
  tags: string[]
  date: string
  sourceUrl: string
  entities?: {
    dates?: string[]
    departments?: string[]
    regulations?: string[]
    vendors?: string[]
    amounts?: string[]
  }
  extractedData?: {
    vendorName?: string
    invoiceNumber?: string
    amount?: string
    dueDate?: string
    poNumber?: string
  }
  acknowledged: string[]
  language: string
}

const documents: Document[] = [
  {
    id: "1",
    title: "Safety Protocol Update - Platform Emergency Procedures",
    summary:
      "• Updated emergency evacuation procedures for all metro stations\n• New safety equipment installation guidelines\n• Enhanced passenger communication protocols\n• Staff training requirements for emergency response",
    tags: ["Safety", "Urgent"],
    date: "2024-01-15T10:30:00Z",
    sourceUrl: "#",
    entities: {
      dates: ["2024-01-15"],
      departments: ["Safety & Compliance", "Operations"],
      regulations: ["CMRS/2024/01", "Safety Protocol SP-001"],
    },
    acknowledged: [],
    language: "english",
  },
  {
    id: "2",
    title: "Q4 Financial Report - Revenue Analysis",
    summary:
      "• Quarterly revenue increased by 12% compared to Q3\n• Passenger ridership statistics and trends\n• Operating cost breakdown and optimization opportunities\n• Budget allocation for upcoming infrastructure projects",
    tags: ["Finance"],
    date: "2024-01-14T14:20:00Z",
    sourceUrl: "#",
    entities: {
      dates: ["2024-01-14", "Q4 2023"],
      departments: ["Finance & Procurement"],
      amounts: ["₹45,67,890", "12% increase"],
    },
    acknowledged: [],
    language: "english",
  },
  {
    id: "3",
    title: "Rolling Stock Maintenance Schedule - January 2024",
    summary:
      "• Preventive maintenance calendar for all metro trains\n• Critical component replacement timeline\n• Maintenance crew assignments and schedules\n• Quality assurance checkpoints and procedures",
    tags: ["Maintenance"],
    date: "2024-01-13T09:15:00Z",
    sourceUrl: "#",
    entities: {
      dates: ["2024-01-13", "January 2024"],
      departments: ["Rolling Stock & Maintenance"],
      regulations: ["Maintenance Manual MM-2024"],
    },
    acknowledged: [],
    language: "english",
  },
  {
    id: "4",
    title: "Signal System Upgrade - Phase 2 Implementation",
    summary:
      "• Advanced signaling technology deployment plan\n• Integration timeline with existing infrastructure\n• Safety testing protocols and validation procedures\n• Staff training program for new signal systems",
    tags: ["Safety", "Maintenance"],
    date: "2024-01-12T16:45:00Z",
    sourceUrl: "#",
    entities: {
      dates: ["2024-01-12"],
      departments: ["Safety & Compliance", "Operations"],
      regulations: ["Signal Upgrade SU-2024"],
    },
    acknowledged: [],
    language: "english",
  },
  {
    id: "5",
    title: "Customer Service Enhancement Initiative",
    summary:
      "• New digital ticketing system rollout strategy\n• Mobile app feature updates and improvements\n• Customer feedback analysis and response plan\n• Service quality metrics and performance indicators",
    tags: ["Finance"],
    date: "2024-01-11T11:30:00Z",
    sourceUrl: "#",
    entities: {
      dates: ["2024-01-11"],
      departments: ["Customer Service"],
      regulations: ["Customer Service CS-001"],
    },
    acknowledged: [],
    language: "english",
  },
]

const cn = (...classes: (string | undefined | null | false)[]) => {
  return classes.filter(Boolean).join(" ")
}

const getDocumentsForRole = (role: string, documents: Document[]): Document[] => {
  switch (role) {
    case "safety_officer":
      return documents.filter(
        (doc) => doc.tags.includes("Safety") || doc.entities?.departments?.includes("Safety & Compliance"),
      )
    case "finance_officer":
      return documents.filter(
        (doc) =>
          doc.tags.includes("Finance") ||
          doc.tags.includes("Invoice") ||
          doc.entities?.departments?.includes("Finance & Procurement"),
      )
    case "maintenance_manager":
      return documents.filter(
        (doc) => doc.tags.includes("Maintenance") || doc.entities?.departments?.includes("Rolling Stock & Maintenance"),
      )
    case "executive_management":
      return documents // Executives see all documents
    default:
      return documents
  }
}

// UI Components
const Button = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "default" | "outline" | "destructive"
    size?: "default" | "sm" | "lg"
  }
>(({ className, variant = "default", size = "default", ...props }, ref) => {
  const baseClasses =
    "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none ring-offset-background"

  const variants = {
    default: "bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border border-input hover:bg-accent hover:text-accent-foreground",
    destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
  }

  const sizes = {
    default: "h-10 py-2 px-4",
    sm: "h-9 px-3 rounded-md",
    lg: "h-11 px-8 rounded-md",
  }

  return <button className={cn(baseClasses, variants[variant], sizes[size], className)} ref={ref} {...props} />
})

const Card = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("rounded-lg border bg-card text-card-foreground shadow-sm", className)} {...props} />
)

const CardHeader = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("flex flex-col space-y-1.5 p-6", className)} {...props} />
)

const CardTitle = ({ className, ...props }: React.HTMLAttributes<HTMLHeadingElement>) => (
  <h3 className={cn("text-2xl font-semibold leading-none tracking-tight", className)} {...props} />
)

const CardContent = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn("p-6 pt-0", className)} {...props} />
)

const Badge = ({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & { variant?: "default" | "secondary" | "destructive" }) => {
  const variants = {
    default: "bg-primary hover:bg-primary/80 text-primary-foreground",
    secondary: "bg-secondary hover:bg-secondary/80 text-secondary-foreground",
    destructive: "bg-destructive hover:bg-destructive/80 text-destructive-foreground",
  }

  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        variants[variant],
        className,
      )}
      {...props}
    />
  )
}

// User Switcher Component with Switch User Feature
interface UserSwitcherProps {
  currentUser: AuthUser
  onUserSwitch: (user: AuthUser) => void
  onLogout: () => void
}

function UserSwitcher({ currentUser, onUserSwitch, onLogout }: UserSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [showSwitchForm, setShowSwitchForm] = useState(false)
  const [switchCredentials, setSwitchCredentials] = useState({
    username: "",
    password: "",
    role: "",
  })
  const [switchError, setSwitchError] = useState<string | null>(null)

  const handleSwitchUser = () => {
    // Import validation function
    import("@/lib/auth").then(({ validateLogin }) => {
      const result = validateLogin(switchCredentials.username, switchCredentials.password, switchCredentials.role)

      if (result.success && result.user) {
        onUserSwitch(result.user)
        setShowSwitchForm(false)
        setIsOpen(false)
        setSwitchCredentials({ username: "", password: "", role: "" })
        setSwitchError(null)
      } else {
        setSwitchError(result.error || "Switch user failed")
      }
    })
  }

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-blue-600 dark:hover:bg-blue-700 transition-colors"
      >
        <div className="h-8 w-8 rounded-full bg-blue-300 dark:bg-blue-600 flex items-center justify-center">
          <LayoutDashboard className="h-4 w-4 text-blue-800 dark:text-blue-200" />
        </div>
        <div className="flex-1 text-left">
          <div className="text-sm font-medium text-white">{currentUser.name}</div>
          <div className="text-xs text-blue-200">{currentUser.department}</div>
        </div>
        <ChevronDown className="h-4 w-4 text-blue-200" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-gray-800 rounded-lg shadow-lg border dark:border-gray-700 z-50">
          {!showSwitchForm ? (
            <>
              <div className="p-3 border-b dark:border-gray-700">
                <div className="text-sm font-medium text-gray-900 dark:text-gray-100">{currentUser.name}</div>
                <div className="text-xs text-gray-500 dark:text-gray-400">{currentUser.department}</div>
              </div>

              <button
                onClick={() => setShowSwitchForm(true)}
                className="flex items-center gap-3 w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                <LayoutDashboard className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-900 dark:text-gray-100">Switch User</span>
              </button>

              <button
                onClick={() => {
                  onLogout()
                  setIsOpen(false)
                }}
                className="flex items-center gap-3 w-full p-3 text-left hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors rounded-b-lg"
              >
                <LogOut className="h-4 w-4 text-gray-600 dark:text-gray-400" />
                <span className="text-sm text-gray-900 dark:text-gray-100">Logout</span>
              </button>
            </>
          ) : (
            <div className="p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-900 dark:text-gray-100">Switch User</h3>
                <button
                  onClick={() => {
                    setShowSwitchForm(false)
                    setSwitchError(null)
                    setSwitchCredentials({ username: "", password: "", role: "" })
                  }}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ×
                </button>
              </div>

              {switchError && (
                <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20 p-2 rounded">
                  {switchError}
                </div>
              )}

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Username"
                  value={switchCredentials.username}
                  onChange={(e) => {
                    setSwitchCredentials((prev) => ({ ...prev, username: e.target.value }))
                    setSwitchError(null)
                  }}
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />

                <input
                  type="password"
                  placeholder="Password"
                  value={switchCredentials.password}
                  onChange={(e) => {
                    setSwitchCredentials((prev) => ({ ...prev, password: e.target.value }))
                    setSwitchError(null)
                  }}
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                />

                <select
                  value={switchCredentials.role}
                  onChange={(e) => {
                    setSwitchCredentials((prev) => ({ ...prev, role: e.target.value }))
                    setSwitchError(null)
                  }}
                  className="w-full px-3 py-2 text-xs border border-gray-300 dark:border-gray-600 rounded bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                >
                  <option value="">Select Role</option>
                  <option value="executive_management">Executive Management</option>
                  <option value="finance_officer">Finance Officer</option>
                  <option value="safety_officer">Safety Officer</option>
                </select>

                <button
                  onClick={handleSwitchUser}
                  disabled={!switchCredentials.username || !switchCredentials.password || !switchCredentials.role}
                  className="w-full px-3 py-2 text-xs bg-blue-600 text-white rounded hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Switch User
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Document Card Component
interface DocumentCardProps {
  document: Document
}

function DocumentCard({ document }: DocumentCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    })
  }

  const formatSummary = (summary: string) => {
    return summary.split("\\n").map((line, index) => (
      <div key={index} className="text-sm text-muted-foreground">
        {line}
      </div>
    ))
  }

  return (
    <Card className="h-full border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg font-semibold text-balance leading-tight">{document.title}</CardTitle>
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          {formatDate(document.date)}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-1">{formatSummary(document.summary)}</div>

        <div className="flex flex-wrap gap-2">
          {document.tags.map((tag) => (
            <Badge
              key={tag}
              variant={tag === "Urgent" ? "destructive" : "secondary"}
              className={tag === "Urgent" ? "bg-red-500 hover:bg-red-600" : ""}
            >
              {tag}
            </Badge>
          ))}
        </div>

        <Button variant="outline" size="sm" className="w-full bg-transparent" asChild>
          <a href={document.sourceUrl} target="_blank" rel="noopener noreferrer">
            <ExternalLink className="h-4 w-4 mr-2" />
            View Source
          </a>
        </Button>
      </CardContent>
    </Card>
  )
}

// Navigation items
const navigation = [
  { name: "Dashboard", href: "dashboard", icon: LayoutDashboard },
  { name: "All Documents", href: "documents", icon: FileText }, // Changed from "Documents" to "All Documents"
  { name: "Reports", href: "reports", icon: BarChart3 },
  { name: "Settings", href: "settings", icon: Settings },
]

// Sidebar Component
interface SidebarProps {
  currentUser: AuthUser
  currentPage: string
  setCurrentPage: (page: string) => void
  onUserSwitch: (user: AuthUser) => void
  onLogout: () => void
}

function Sidebar({ currentUser, currentPage, setCurrentPage, onUserSwitch, onLogout }: SidebarProps) {
  const { isDark, toggleTheme } = useTheme()

  return (
    <div className="flex h-screen w-64 flex-col bg-[#0063B1] dark:bg-gray-900 text-white">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-blue-600 dark:border-gray-700">
        <Train className="h-8 w-8" />
        <div>
          <h1 className="text-lg font-bold">KMRL</h1>
          <p className="text-xs text-blue-200 dark:text-gray-400">MetroMind System</p>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-blue-600 dark:border-gray-700">
        <UserSwitcher currentUser={currentUser} onUserSwitch={onUserSwitch} onLogout={onLogout} />
      </div>

      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = currentPage === item.href
            return (
              <li key={item.name}>
                <button
                  onClick={() => setCurrentPage(item.href)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors w-full text-left",
                    isActive
                      ? "bg-blue-700 dark:bg-gray-700 text-white"
                      : "text-blue-100 dark:text-gray-300 hover:bg-blue-600 dark:hover:bg-gray-700 hover:text-white rounded-lg transition-colors",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </button>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="px-4 py-4 border-t border-blue-600 dark:border-gray-700 space-y-4">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-blue-100 dark:text-gray-300 hover:bg-blue-600 dark:hover:bg-gray-700 hover:text-white rounded-lg transition-colors"
        >
          {isDark ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          {isDark ? "Light Mode" : "Dark Mode"}
        </button>

        <div>
          <p className="text-xs text-blue-200 dark:text-gray-400">Kochi Metro Rail Limited</p>
          <p className="text-xs text-blue-300 dark:text-gray-500">Document Dispatch System</p>
        </div>
      </div>
    </div>
  )
}

// Dashboard Component
interface DashboardProps {
  currentUser: AuthUser
}

function Dashboard({ currentUser }: DashboardProps) {
  const roleBasedDocuments = getDocumentsForRole(currentUser.role, documents)
  const recentDocuments = roleBasedDocuments.slice(0, 3)

  const getMetricsForRole = () => {
    switch (currentUser.role) {
      case "safety_officer":
        return {
          primary: roleBasedDocuments.filter((doc) => doc.tags.includes("Safety")).length,
          secondary: 3, // Set compliance items to 3 for safety officer
          urgent: 6, // Set urgent safety issues to 6 for safety officer
        }
      case "finance_officer":
        return {
          primary: roleBasedDocuments.filter((doc) => doc.tags.includes("Finance")).length,
          secondary: 2, // Set compliance items to 2 for finance officer
          urgent: 5, // Set urgent safety issues to 5 for finance officer
        }
      case "maintenance_manager":
        return {
          primary: roleBasedDocuments.filter((doc) => doc.tags.includes("Maintenance")).length,
          secondary: roleBasedDocuments.filter((doc) => doc.tags.includes("Rolling Stock")).length,
          urgent: roleBasedDocuments.filter((doc) => doc.tags.includes("Urgent")).length,
        }
      case "executive_management":
        return {
          primary: documents.length,
          secondary: 1, // Set compliance items to 1 for executive management
          urgent: 4, // Set urgent safety issues to 4 for executive management
        }
      default:
        return { primary: 24, secondary: 5, urgent: 2 }
    }
  }

  const metrics = getMetricsForRole()

  const getDashboardContent = () => {
    switch (currentUser.role) {
      case "safety_officer":
        return {
          title: "Safety & Compliance Dashboard",
          subtitle: "Monitor safety protocols, compliance status, and urgent safety matters",
          metrics: [
            { title: "Safety Documents", value: metrics.primary, icon: Shield, color: "text-red-600" },
            { title: "Compliance Items", value: metrics.secondary, icon: FileText, color: "text-orange-600" },
            { title: "Urgent Safety Issues", value: metrics.urgent, icon: AlertTriangle, color: "text-red-700" },
          ],
        }
      case "finance_officer":
        return {
          title: "Finance & Procurement Dashboard",
          subtitle: "Track financial documents, invoices, and procurement activities",
          metrics: [
            { title: "Financial Documents", value: metrics.primary, icon: DollarSign, color: "text-green-600" },
            { title: "Compliance Items", value: metrics.secondary, icon: FileText, color: "text-orange-600" },
            { title: "Urgent Safety Issues", value: metrics.urgent, icon: Clock, color: "text-red-600" },
          ],
        }
      case "maintenance_manager":
        return {
          title: "Maintenance & Operations Dashboard",
          subtitle: "Monitor maintenance schedules, equipment status, and operational requirements",
          metrics: [
            { title: "Maintenance Documents", value: metrics.primary, icon: Wrench, color: "text-blue-600" },
            { title: "Rolling Stock Items", value: metrics.secondary, icon: FileText, color: "text-orange-600" },
            { title: "Critical Maintenance", value: metrics.urgent, icon: AlertTriangle, color: "text-red-600" },
          ],
        }
      case "executive_management":
        return {
          title: "Executive Management Dashboard",
          subtitle: "High-level overview of all operations, urgent matters, and strategic decisions",
          metrics: [
            { title: "Total Documents", value: metrics.primary, icon: FileText, color: "text-[#0063B1]" },
            { title: "Compliance Items", value: metrics.secondary, icon: AlertTriangle, color: "text-red-600" },
            { title: "Urgent Safety Issues", value: metrics.urgent, icon: Clock, color: "text-orange-600" },
          ],
        }
      default:
        return {
          title: "Executive Dashboard",
          subtitle: "Overview of document processing and system status",
          metrics: [
            { title: "Documents Processed Today", value: 24, icon: FileText, color: "text-[#0063B1]" },
            { title: "Pending Actions", value: 5, icon: Clock, color: "text-orange-600" },
            { title: "Urgent Documents", value: 2, icon: AlertTriangle, color: "text-red-600" },
          ],
        }
    }
  }

  const dashboardContent = getDashboardContent()

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">{dashboardContent.title}</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-2">{dashboardContent.subtitle}</p>
        <div className="mt-2 text-sm text-gray-500 dark:text-gray-500">
          Welcome back, {currentUser.name} • {currentUser.department}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {dashboardContent.metrics?.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.title}</CardTitle>
              <metric.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${metric.color}`}>{metric.value}</div>
              <p className="text-xs text-muted-foreground">
                {currentUser?.role === "executive_management" ? "Requires attention" : "In your department"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-6">
          {currentUser?.role === "executive_management"
            ? "Recent High-Priority Documents"
            : `Recent Documents - ${currentUser?.department || "All Departments"}`}
        </h2>
        {recentDocuments.length > 0 ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {recentDocuments.map((document) => (
              <DocumentCard key={document.id} document={document} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">No documents found</h3>
              <p className="text-gray-500 dark:text-gray-400">No documents match your role permissions at this time.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

// Documents Page Component
interface DocumentsPageProps {
  currentUser: AuthUser
  documents: Document[]
}

function DocumentsPage({ currentUser, documents }: DocumentsPageProps) {
  const [activeFilter, setActiveFilter] = useState("All")
  const [language, setLanguage] = useState("original")

  const filterChips = ["All", "Safety", "Maintenance", "Finance", "Urgent"]

  const filteredDocuments = useMemo(() => {
    const roleBasedDocs = getDocumentsForRole(currentUser.role, documents)
    if (activeFilter === "All") return roleBasedDocs
    return roleBasedDocs.filter((doc) => doc.tags.includes(activeFilter))
  }, [documents, activeFilter, currentUser.role])

  const LanguageButton = ({ lang, label }: { lang: string; label: string }) => (
    <button
      onClick={() => setLanguage(lang)}
      className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${
        language === lang
          ? "bg-orange-500 text-white shadow-lg"
          : "bg-white text-gray-700 hover:bg-gray-100 dark:bg-gray-700 dark:text-gray-300 dark:hover:bg-gray-600"
      }`}
    >
      {label}
    </button>
  )

  return (
    <div className="p-8">
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md z-10 py-4 mb-6 sticky top-0 rounded-b-2xl shadow-lg border-b border-gray-100 dark:border-gray-700">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">All Documents</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">
              Filtered for <span className="font-semibold">{activeFilter}</span>. Found {filteredDocuments.length}{" "}
              documents.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100 dark:bg-gray-700">
              <Globe className="w-4 h-4 text-gray-500 mx-1" />
              <LanguageButton lang="original" label="Original" />
              <LanguageButton lang="english" label="English" />
              <LanguageButton lang="malayalam" label="മലയാളം" />
            </div>
            <button className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-400 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:from-orange-600 hover:to-orange-500 transition-colors">
              <PlusCircle className="w-5 h-5" />
              New Upload
            </button>
          </div>
        </div>
        <div className="mt-6 flex gap-2 flex-wrap">
          {filterChips.map((chip) => (
            <button
              key={chip}
              onClick={() => setActiveFilter(chip)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-full border transition-colors ${
                activeFilter === chip
                  ? "bg-orange-500 text-white border-orange-500 shadow-md"
                  : "bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600"
              }`}
            >
              {chip}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredDocuments.map((document) => (
          <DocumentCard key={document.id} document={document} />
        ))}
      </div>
    </div>
  )
}

// Reports Page Component
interface ReportsPageProps {
  documents: Document[]
}

function ReportsPage({ documents }: ReportsPageProps) {
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    documents.forEach((doc) => {
      doc.tags.forEach((tag) => {
        if (["Safety", "Finance", "Maintenance", "Engineering", "Urgent"].includes(tag)) {
          counts[tag] = (counts[tag] || 0) + 1
        }
      })
    })
    return counts
  }, [documents])

  const maxCount = Math.max(...Object.values(categoryCounts), 1)

  return (
    <div className="p-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Reports</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">Analytics and performance reports</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8 mb-8">
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Total Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">10</div>
            <p className="text-sm text-muted-foreground">All processed documents</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Urgent Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">4</div>
            <p className="text-sm text-muted-foreground">Requiring immediate attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Safety Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">6</div>
            <p className="text-sm text-muted-foreground">Safety-related documents</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Finance Documents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">3</div>
            <p className="text-sm text-muted-foreground">Financial documents</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <CardHeader>
            <CardTitle>Documents by Category</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {Object.entries(categoryCounts).map(([category, count]) => (
                <div key={category} className="flex items-center gap-4">
                  <span className="w-32 text-right font-medium text-gray-700 dark:text-gray-300">{category}</span>
                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-6">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-cyan-500 h-6 rounded-full flex items-center justify-end pr-2 text-white text-sm font-bold"
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    >
                      {count}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Document Processing Trend</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center text-gray-500 dark:text-gray-400">
              <div className="text-center">
                <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                <p>Processing trend visualization</p>
                <p className="text-sm">Chart implementation in progress</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Settings Page Component
function SettingsPage() {
  return (
    <div className="p-8">
      <header>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">Settings</h1>
        <p className="mt-1 text-gray-600 dark:text-gray-400">System configuration and preferences</p>
      </header>

      <div className="mt-8 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>User Preferences</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Default Language
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                <option value="english">English</option>
                <option value="malayalam">Malayalam</option>
                <option value="original">Original</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Documents per Page
              </label>
              <select className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100">
                <option value="10">10</option>
                <option value="25">25</option>
                <option value="50">50</option>
              </select>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Email Notifications</span>
              <input type="checkbox" className="rounded" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Urgent Document Alerts</span>
              <input type="checkbox" className="rounded" defaultChecked />
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Weekly Reports</span>
              <input type="checkbox" className="rounded" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
              <p>
                <strong>Version:</strong> MetroMind v2.1.0
              </p>
              <p>
                <strong>Last Updated:</strong> January 2024
              </p>
              <p>
                <strong>System Status:</strong> <span className="text-green-600">Operational</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

// Main Dashboard App Component
interface DashboardAppProps {
  currentUser: AuthUser
  onUserSwitch: (user: AuthUser) => void
  onLogout: () => void
}

export default function DashboardApp({ currentUser, onUserSwitch, onLogout }: DashboardAppProps) {
  const [currentPage, setCurrentPage] = useState("dashboard")

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
        <div className="flex h-screen">
          <Sidebar
            currentUser={currentUser}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            onUserSwitch={onUserSwitch}
            onLogout={onLogout}
          />
          <main className="flex-1 overflow-auto">
            {currentPage === "dashboard" && <Dashboard currentUser={currentUser} />}
            {currentPage === "documents" && <DocumentsPage currentUser={currentUser} documents={documents} />}
            {currentPage === "reports" && <ReportsPage documents={documents} />}
            {currentPage === "settings" && <SettingsPage />}
          </main>
        </div>
      </div>
    </ThemeProvider>
  )
}
