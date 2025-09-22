"use client"

import React, { createContext, useContext, useState, type ReactNode } from "react"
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
} from "lucide-react"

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

interface AppUser {
  id: string
  name: string
  role: "safety_officer" | "finance_officer" | "maintenance_manager" | "executive"
  department: string
  email: string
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

const users: AppUser[] = [
  {
    id: "1",
    name: "Rajesh Kumar",
    role: "safety_officer",
    department: "Safety & Compliance",
    email: "rajesh.kumar@kmrl.co.in",
  },
  {
    id: "2",
    name: "Priya Nair",
    role: "finance_officer",
    department: "Finance & Procurement",
    email: "priya.nair@kmrl.co.in",
  },
  {
    id: "3",
    name: "Suresh Menon",
    role: "maintenance_manager",
    department: "Rolling Stock & Maintenance",
    email: "suresh.menon@kmrl.co.in",
  },
  {
    id: "4",
    name: "Dr. Anita Sharma",
    role: "executive",
    department: "Executive Management",
    email: "anita.sharma@kmrl.co.in",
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
    case "executive":
      return documents // Executives see all documents
    default:
      return documents
  }
}

interface DocumentContextType {
  documents: Document[]
  currentUser: AppUser | null
  setCurrentUser: (user: AppUser | null) => void
}

const DocumentContext = createContext<DocumentContextType | undefined>(undefined)

function DocumentProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AppUser | null>(users[0])

  return (
    <DocumentContext.Provider
      value={{
        documents,
        currentUser,
        setCurrentUser,
      }}
    >
      {children}
    </DocumentContext.Provider>
  )
}

function useDocuments() {
  const context = useContext(DocumentContext)
  if (context === undefined) {
    throw new Error("useDocuments must be used within a DocumentProvider")
  }
  return context
}

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "outline" | "destructive"
  size?: "default" | "sm" | "lg"
  asChild?: boolean
  children: React.ReactNode
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "default", asChild = false, ...props }, ref) => {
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

    if (asChild) {
      return (
        <div className={cn(baseClasses, variants[variant], sizes[size], className)} {...props}>
          {props.children}
        </div>
      )
    }

    return <button className={cn(baseClasses, variants[variant], sizes[size], className)} ref={ref} {...props} />
  },
)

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
    return summary.split("\n").map((line, index) => (
      <div key={index} className="text-sm text-muted-foreground">
        {line}
      </div>
    ))
  }

  return (
    <Card className="h-full border border-gray-200 hover:shadow-md transition-shadow">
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

function UserSwitcher() {
  const { currentUser, setCurrentUser } = useDocuments()
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 w-full p-2 rounded-lg hover:bg-blue-600 transition-colors"
      >
        <div className="h-8 w-8 rounded-full bg-blue-300 flex items-center justify-center">
          <Calendar className="h-4 w-4 text-blue-800" />
        </div>
        <div className="flex-1 text-left">
          <div className="text-sm font-medium text-white">{currentUser?.name}</div>
          <div className="text-xs text-blue-200">{currentUser?.department}</div>
        </div>
        <ChevronDown className="h-4 w-4 text-blue-200" />
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-lg shadow-lg border z-50">
          {users.map((user) => (
            <button
              key={user.id}
              onClick={() => {
                setCurrentUser(user)
                setIsOpen(false)
              }}
              className={cn(
                "flex items-center gap-3 w-full p-3 text-left hover:bg-gray-50 first:rounded-t-lg last:rounded-b-lg",
                currentUser?.id === user.id ? "bg-blue-50" : "",
              )}
            >
              <div className="h-8 w-8 rounded-full bg-gray-200 flex items-center justify-center">
                <Calendar className="h-4 w-4 text-gray-600" />
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">{user.name}</div>
                <div className="text-xs text-gray-500">{user.department}</div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "Documents", href: "/documents", icon: FileText },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
]

function Sidebar() {
  const pathname = "/"

  return (
    <div className="flex h-screen w-64 flex-col bg-[#0063B1] text-white">
      <div className="flex items-center gap-3 px-6 py-6 border-b border-blue-600">
        <Train className="h-8 w-8" />
        <div>
          <h1 className="text-lg font-bold">KMRL</h1>
          <p className="text-xs text-blue-200">MetroMind System</p>
        </div>
      </div>

      <div className="px-4 py-4 border-b border-blue-600">
        <UserSwitcher />
      </div>

      <nav className="flex-1 px-4 py-6">
        <ul className="space-y-2">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <li key={item.name}>
                <div
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors cursor-pointer",
                    isActive ? "bg-blue-700 text-white" : "text-blue-100 hover:bg-blue-600 hover:text-white",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </div>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="px-6 py-4 border-t border-blue-600">
        <p className="text-xs text-blue-200">Kochi Metro Rail Limited</p>
        <p className="text-xs text-blue-300">Document Dispatch System</p>
      </div>
    </div>
  )
}

function Dashboard() {
  const { documents, currentUser } = useDocuments()

  const roleBasedDocuments = currentUser ? getDocumentsForRole(currentUser.role, documents) : documents
  const recentDocuments = roleBasedDocuments.slice(0, 3)

  const getMetricsForRole = () => {
    if (!currentUser) return { primary: 24, secondary: 5, urgent: 2 }

    switch (currentUser.role) {
      case "safety_officer":
        return {
          primary: roleBasedDocuments.filter((doc) => doc.tags.includes("Safety")).length,
          secondary: roleBasedDocuments.filter((doc) => doc.tags.includes("Compliance")).length,
          urgent: roleBasedDocuments.filter((doc) => doc.tags.includes("Urgent")).length,
        }
      case "finance_officer":
        return {
          primary: roleBasedDocuments.filter((doc) => doc.tags.includes("Finance")).length,
          secondary: roleBasedDocuments.filter((doc) => doc.tags.includes("Invoice")).length,
          urgent: roleBasedDocuments.filter((doc) => doc.extractedData?.amount).length,
        }
      case "maintenance_manager":
        return {
          primary: roleBasedDocuments.filter((doc) => doc.tags.includes("Maintenance")).length,
          secondary: roleBasedDocuments.filter((doc) => doc.tags.includes("Rolling Stock")).length,
          urgent: roleBasedDocuments.filter((doc) => doc.tags.includes("Urgent")).length,
        }
      case "executive":
        return {
          primary: documents.length,
          secondary: documents.filter((doc) => doc.tags.includes("Urgent")).length,
          urgent: documents.filter((doc) => !doc.acknowledged?.length).length,
        }
      default:
        return { primary: 24, secondary: 5, urgent: 2 }
    }
  }

  const metrics = getMetricsForRole()

  const getDashboardContent = () => {
    if (!currentUser)
      return { title: "Executive Dashboard", subtitle: "Overview of document processing and system status" }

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
            { title: "Pending Invoices", value: metrics.secondary, icon: FileText, color: "text-orange-600" },
            { title: "Payment Due", value: metrics.urgent, icon: Clock, color: "text-red-600" },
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
      case "executive":
        return {
          title: "Executive Management Dashboard",
          subtitle: "High-level overview of all operations, urgent matters, and strategic decisions",
          metrics: [
            { title: "Total Documents", value: metrics.primary, icon: FileText, color: "text-[#0063B1]" },
            { title: "Urgent Items", value: metrics.secondary, icon: AlertTriangle, color: "text-red-600" },
            { title: "Pending Acknowledgments", value: metrics.urgent, icon: Clock, color: "text-orange-600" },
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
        <h1 className="text-3xl font-bold text-gray-900">{dashboardContent.title}</h1>
        <p className="text-gray-600 mt-2">{dashboardContent.subtitle}</p>
        {currentUser && (
          <div className="mt-2 text-sm text-gray-500">
            Welcome back, {currentUser.name} • {currentUser.department}
          </div>
        )}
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
                {currentUser?.role === "executive" ? "Requires attention" : "In your department"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-6">
          {currentUser?.role === "executive"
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
              <h3 className="text-lg font-medium text-gray-900 mb-2">No documents found</h3>
              <p className="text-gray-500">No documents match your role permissions at this time.</p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default function KMRLDashboardApp() {
  return (
    <div className="min-h-screen bg-gray-50">
      <style jsx global>{`
        :root {
          --background: oklch(1 0 0);
          --foreground: oklch(0.145 0 0);
          --card: oklch(1 0 0);
          --card-foreground: oklch(0.145 0 0);
          --primary: oklch(0.205 0 0);
          --primary-foreground: oklch(0.985 0 0);
          --secondary: oklch(0.97 0 0);
          --secondary-foreground: oklch(0.205 0 0);
          --muted: oklch(0.97 0 0);
          --muted-foreground: oklch(0.556 0 0);
          --destructive: oklch(0.577 0.245 27.325);
          --destructive-foreground: oklch(0.577 0.245 27.325);
          --border: oklch(0.922 0 0);
          --ring: oklch(0.708 0 0);
        }
        
        .text-muted-foreground {
          color: oklch(0.556 0 0);
        }
        
        .bg-card {
          background-color: oklch(1 0 0);
        }
        
        .text-card-foreground {
          color: oklch(0.145 0 0);
        }
      `}</style>

      <DocumentProvider>
        <div className="flex h-screen bg-gray-50">
          <Sidebar />
          <main className="flex-1 overflow-auto">
            <Dashboard />
          </main>
        </div>
      </DocumentProvider>
    </div>
  )
}
