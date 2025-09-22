"use client"

import { useState, useMemo, useEffect, useCallback } from "react"
import {
  LayoutDashboard,
  FileText,
  BarChart2,
  PlusCircle,
  UploadCloud,
  X,
  Loader2,
  AlertTriangle,
  Users,
  Shield,
  DollarSign,
  Clock,
  CheckCircle,
  LogOut,
  Building,
  Table,
  Languages,
  Globe,
  ArrowLeft,
  Paperclip,
} from "lucide-react"

// --- MOCK DATA & SECURE CREDENTIALS --- //
// Passwords will be hashed at runtime.
// Original Passwords: Exec2025!@, Safety2025!@, Finance2025!@

const USER_CREDENTIALS = {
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

const BILINGUAL_DOCUMENTS = [
  {
    id: "doc-001",
    title: "CMRS_Urgent_Directive_PSD_Audit_2025-004.pdf",
    title_ml: "സിഎംആർഎസ് അടിയന്തര നിർദ്ദേശം - പിഎസ്ഡി ഓഡിറ്റ്",
    summary: `<ul><li><strong>Mandate:</strong> Conduct immediate audit of all Traction Power Sub-station (TSS) cooling systems.</li><li><strong>Action:</strong> Perform thermal imaging tests on transformers by deadline.</li></ul>`,
    summary_ml: `<ul><li><strong>നിർദ്ദേശം:</strong> എല്ലാ ട്രാക്ഷൻ പവർ സബ്-സ്റ്റേഷൻ (ടിഎസ്എസ്) കൂളിംഗ് സിസ്റ്റങ്ങളിലും അടിയന്തര ഓഡിറ്റ് നടത്തുക.</li><li><strong>പ്രവർത്തനം:</strong> സമയപരിധിക്കുള്ളിൽ ട്രാൻസ്ഫോർമറുകളിൽ തെർമൽ ഇമേജിംഗ് ടെസ്റ്റുകൾ നടത്തുക.</li></ul>`,
    language: "english",
    tags: ["Safety", "Urgent", "CMRS", "Engineering"],
    date: "2025-09-20T11:00:00Z",
    actionRequired: true,
    deadline: "2025-09-30T23:59:59Z",
    format: "Well-formatted Digital PDF",
    formatIcon: Building,
    entities: { "Ref Number": "CMRS/SC/KMRL/2025/004", Deadline: "2025-09-30", Authority: "CMRS" },
  },
  {
    id: "doc-002",
    title: "Invoice_INV-2025-9821_InfraSolutions.pdf",
    title_ml: "ഇൻവോയ്സ്_INV-2025-9821_ഇൻഫ്രാസൊല്യൂഷൻസ്.pdf",
    summary: `<ul><li><strong>Vendor:</strong> InfraSolutions Pvt. Ltd.</li><li><strong>Total Amount:</strong> ₹3,92,940.00</li><li><strong>Action:</strong> Process payment by due date.</li></ul>`,
    summary_ml: `<ul><li><strong>വെണ്ടർ:</strong> ഇൻഫ്രാസൊല്യൂഷൻസ് പ്രൈവറ്റ് ലിമിറ്റഡ്.</li><li><strong>ആകെ തുക:</strong> ₹3,92,940.00</li><li><strong>പ്രവർത്തനം:</strong> നിശ്ചിത തീയതിക്കുള്ളിൽ പണമടയ്ക്കുക.</li></ul>`,
    language: "english",
    tags: ["Finance", "Invoice", "Vendor"],
    date: "2025-09-19T14:30:00Z",
    actionRequired: true,
    deadline: "2025-10-19T23:59:59Z",
    format: "Digital PDF with Table",
    formatIcon: Table,
    entities: { "Invoice Number": "INV-2025-9821", Vendor: "InfraSolutions Pvt. Ltd.", "Total Amount": "₹3,92,940.00" },
  },
  {
    id: "doc-006",
    title: "PublicNotice_Service_Disruption_Malayalam.pdf",
    title_en: "Public Notice: Service Disruption (Malayalam)",
    summary: `<ul><li><strong>ചുരുക്കം:</strong> അടിയന്തര അറ്റകുറ്റപ്പണികൾക്കായി, 2025 സെപ്റ്റംബർ 23, ചൊവ്വാഴ്ച രാത്രി 10 മണിക്ക് ശേഷം ആലുവയ്ക്കും പുളിഞ്ചോടിനും ഇടയിലുള്ള മെട്രോ സർവീസുകൾ നിർത്തിവെക്കുന്നതാണ്.</li></ul>`,
    summary_en: `<ul><li><strong>Summary:</strong> For urgent maintenance, metro services between Aluva and Pulinchodu will be suspended after 10:00 PM on Tuesday, 23-Sep-2025.</li></ul>`,
    language: "malayalam",
    tags: ["Operations", "Public", "Bilingual"],
    date: "2025-09-21T12:00:00Z",
    actionRequired: false,
    deadline: null,
    format: "Digital PDF",
    formatIcon: Languages,
    entities: { വിഷയം: "സർവീസ് ക്രമീകരണം", തീയതി: "23-09-2025", സ്ഥലം: "ആലുവ - പുളിഞ്ചോട്" },
  },
  {
    id: "doc-005",
    title: "TechReport_Bogie_Vibration_Train14.pdf",
    title_ml: "ടെക് റിപ്പോർട്ട്_ബോഗി വൈബ്രേഷൻ_ട്രെയിൻ 14.pdf",
    summary: `<ul><li><strong>Asset:</strong> Trainset 14, Bogie 2.</li><li><strong>Issue:</strong> High-frequency vibrations due to bearing wear.</li><li><strong>Action:</strong> Immediate replacement of axle box bearing required.</li></ul>`,
    summary_ml: `<ul><li><strong>അസറ്റ്:</strong> ട്രെയിൻസെറ്റ് 14, ബോഗി 2.</li><li><strong>പ്രശ്നം:</strong> ബെയറിംഗ് തകരാർ കാരണം ഉയർന്ന ഫ്രീക്വൻസി വൈബ്രേഷനുകൾ.</li><li><strong>പ്രവർത്തനം:</strong> ആക്സിൽ ബോക്സ് ബെയറിംഗ് ഉടൻ മാറ്റേണ്ടതുണ്ട്.</li></ul>`,
    language: "english",
    tags: ["Maintenance", "Engineering", "Report", "Urgent"],
    date: "2025-09-18T16:00:00Z",
    actionRequired: true,
    deadline: "2025-09-23T23:59:59Z",
    format: "Well-formatted Digital PDF",
    formatIcon: Building,
    entities: { "Report ID": "T-REP/RS/2025/B-089", "Trainset No": "14", Deadline: "23-Sep-2025" },
  },
]

const fakeAIProcessor = (file) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const fname = file.name.toLowerCase()
      const isMalayalam = /[\u0D00-\u0D7F]/.test(file.name) || fname.includes("malayalam")
      const newDoc = {
        id: `doc-${Date.now()}`,
        title: file.name,
        summary: `<ul><li>This is a simulated AI summary for the uploaded file.</li></ul>`,
        tags: ["New Upload", "Internal"],
        date: new Date().toISOString(),
        actionRequired: true,
        deadline: null,
        format: "Digital Upload",
        formatIcon: FileText,
        entities: { "File Name": file.name, "File Size": `${(file.size / 1024).toFixed(1)} KB` },
        language: isMalayalam ? "malayalam" : "english",
      }
      if (isMalayalam) {
        newDoc.tags.push("Bilingual")
        newDoc.title_en = `${file.name} (Translated)`
        newDoc.summary = `<ul><li>അപ്‌ലോഡ് ചെയ്ത ഫയലിനായി സിമുലേറ്റഡ് AI തയ്യാറാക്കിയ സംഗ്രഹം.</li></ul>`
        newDoc.summary_en = `<ul><li>Simulated AI summary for the uploaded file.</li></ul>`
      } else {
        newDoc.title_ml = `${file.name} (വിവർത്തനം)`
        newDoc.summary_ml = `<ul><li>അപ്‌ലോഡ് ചെയ്ത ഫയലിനായി സിമുലേറ്റഡ് AI തയ്യാറാക്കിയ സംഗ്രഹം.</li></ul>`
      }
      if (fname.includes("urgent")) {
        newDoc.tags.push("Urgent")
        newDoc.deadline = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString()
      }
      if (fname.includes("invoice")) newDoc.tags.push("Finance")
      resolve(newDoc)
    }, 2500)
  })
}

const getDeadlineStatus = (deadlineString) => {
  if (!deadlineString) return null
  const now = new Date("2025-09-22T13:53:00Z")
  const deadline = new Date(deadlineString)
  const diffTime = deadline - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  if (diffDays < 0) return { text: `Overdue by ${Math.abs(diffDays)} days`, color: "red", days: diffDays }
  if (diffDays <= 0) return { text: "Due Today", color: "red", days: 0 }
  if (diffDays <= 7) return { text: `Due in ${diffDays} days`, color: "orange", days: diffDays }
  return { text: `Due in ${diffDays} days`, color: "gray", days: diffDays }
}

const getPriorityScore = (doc) => {
  let score = 0
  if (doc.tags.includes("Urgent")) score += 100
  if (doc.tags.includes("Safety")) score += 10
  const deadlineStatus = getDeadlineStatus(doc.deadline)
  if (deadlineStatus) {
    score += Math.max(0, 50 - deadlineStatus.days * 5)
  }
  return score
}

// --- UI COMPONENTS --- //

const LoginScreen = ({ onLogin, cryptoReady }) => {
  const [time, setTime] = useState(new Date("2025-09-22T13:53:15Z"))
  const [selectedRole, setSelectedRole] = useState(null)
  const [inputs, setInputs] = useState({ userId: "", password: "" })
  const [error, setError] = useState(null)

  useEffect(() => {
    const timer = setInterval(() => setTime((prev) => new Date(prev.getTime() + 1000)), 1000)
    return () => clearInterval(timer)
  }, [])

  const handleLoginAttempt = () => {
    if (!cryptoReady) {
      setError("Security library not loaded yet. Please wait a moment.")
      return
    }
    const userProfile = USER_CREDENTIALS[selectedRole.id]
    const enteredPassword = inputs.password
    const salt = userProfile.salt
    const correctHash = userProfile.hashedPassword

    // Hash the entered password with the user's salt
    const enteredHash = CryptoJS.SHA256(enteredPassword + salt).toString()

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
                <button
                  key={profile.id}
                  onClick={() => setSelectedRole(profile)}
                  className="bg-white rounded-2xl border border-gray-200 shadow-lg p-6 text-center flex flex-col items-center hover:shadow-2xl hover:border-blue-400 transition-all duration-300 transform hover:-translate-y-1"
                >
                  <div className={`p-4 rounded-full mb-4 ${profile.color} bg-opacity-10`}>
                    <profile.icon className={`w-12 h-12 ${profile.color}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900">{profile.name}</h3>
                  <p className="text-sm text-gray-500 mt-2">{profile.description}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="w-full max-w-md mx-auto p-8 rounded-2xl shadow-2xl bg-white/80 backdrop-blur-sm border border-gray-100">
            <div className="flex items-center justify-between mb-6">
              <button
                onClick={() => setSelectedRole(null)}
                className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
              >
                <ArrowLeft className="w-5 h-5" />
                <span className="text-sm font-medium">Back</span>
              </button>
              <div className="flex items-center gap-2">
                <selectedRole.icon className={`w-6 h-6 ${selectedRole.color}`} />
                <h2 className="text-xl font-bold">{selectedRole.name}</h2>
              </div>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="User ID"
                value={inputs.userId}
                onChange={(e) => {
                  setInputs((p) => ({ ...p, userId: e.target.value }))
                  setError(null)
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#003B70] focus:border-[#003B70] transition-colors"
              />
              <input
                type="password"
                placeholder="Password"
                value={inputs.password}
                onChange={(e) => {
                  setInputs((p) => ({ ...p, password: e.target.value }))
                  setError(null)
                }}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#003B70] focus:border-[#003B70] transition-colors"
              />
            </div>
            <button
              onClick={handleLoginAttempt}
              disabled={!cryptoReady}
              className="mt-6 w-full bg-gradient-to-r from-[#0063B1] to-cyan-600 text-white font-semibold py-3 px-4 rounded-lg shadow-lg hover:from-[#003B70] hover:to-cyan-800 transition-all duration-300 disabled:opacity-50 disabled:cursor-wait"
            >
              {cryptoReady ? `Login as ${selectedRole.name}` : "Loading Security..."}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

const MainApplication = ({ user, onLogout }) => {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [documents, setDocuments] = useState(BILINGUAL_DOCUMENTS)
  const [language, setLanguage] = useState("original")
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [selectedDoc, setSelectedDoc] = useState(null)

  const handleUpload = async () => {
    if (!selectedFile) return
    setIsProcessing(true)
    const newDocument = await fakeAIProcessor(selectedFile)
    setDocuments((prevDocs) => [newDocument, ...prevDocs])
    setIsProcessing(false)
    setIsUploadDialogOpen(false)
    setSelectedFile(null)
    setCurrentPage("documents")
  }
  const handleDocSelect = (doc) => setSelectedDoc(doc)
  const handleCloseDocDetail = () => setSelectedDoc(null)
  const handleCloseDialog = () => !isProcessing && (setIsUploadDialogOpen(false), setSelectedFile(null))

  const Sidebar = ({ currentPage, setCurrentPage, user, onLogout }) => {
    const navItems = [
      { href: "dashboard", label: "Dashboard", icon: LayoutDashboard },
      { href: "documents", label: "Documents", icon: FileText },
      { href: "reports", label: "Analytics", icon: BarChart2 },
    ]
    return (
      <aside className="w-64 flex-shrink-0 bg-gradient-to-b from-[#003B70] to-[#0063B1] text-white flex flex-col shadow-xl">
        {" "}
        <div className="h-20 flex items-center justify-center px-6 border-b border-white/10">
          {" "}
          <div className="flex items-center gap-3">
            {" "}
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
            </svg>{" "}
            <span className="text-2xl font-extrabold tracking-wider">MetroMind</span>{" "}
          </div>{" "}
        </div>{" "}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {" "}
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={() => setCurrentPage(item.href)}
              className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl text-left text-gray-200 hover:bg-white/20 hover:text-white transition-all duration-200 transform hover:scale-105 ${currentPage === item.href ? "bg-white/20 text-white font-semibold shadow-inner" : ""}`}
            >
              {" "}
              <item.icon className="w-5 h-5" /> <span>{item.label}</span>{" "}
            </button>
          ))}{" "}
        </nav>{" "}
        <div className="p-4 border-t border-white/10">
          {" "}
          <div className="flex items-center gap-3 mb-4">
            {" "}
            <div
              className={`w-12 h-12 rounded-full flex items-center justify-center bg-white/10 ${user.color} bg-opacity-20`}
            >
              <user.icon className="w-7 h-7 text-white" />
            </div>{" "}
            <div>
              {" "}
              <p className="font-semibold text-white">{user.name}</p> <p className="text-xs text-gray-300">
                KMRL User
              </p>{" "}
            </div>{" "}
          </div>{" "}
          <button
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-2 bg-white/10 text-white font-semibold py-2.5 px-3 rounded-lg hover:bg-white/20 transition-colors"
          >
            {" "}
            <LogOut className="w-4 h-4" /> <span>Logout</span>{" "}
          </button>{" "}
        </div>{" "}
      </aside>
    )
  }
  const DocumentCard = ({ doc, language, onCardClick }) => {
    const deadline = getDeadlineStatus(doc.deadline)
    const deadlineColorClasses = {
      red: "bg-red-500 text-white",
      orange: "bg-orange-400 text-white",
      gray: "bg-gray-300 text-gray-800",
    }
    const getDisplayContent = () => {
      if (language === "original") return { title: doc.title, summary: doc.summary }
      if (language === "english") {
        return { title: doc.title_en || doc.title, summary: doc.summary_en || doc.summary }
      }
      if (language === "malayalam") {
        return { title: doc.title_ml || doc.title, summary: doc.summary_ml || doc.summary }
      }
      return { title: doc.title, summary: doc.summary }
    }
    const { title, summary } = getDisplayContent()
    const iconColor = doc.tags.includes("Finance")
      ? "text-green-600"
      : doc.tags.includes("Safety")
        ? "text-orange-500"
        : "text-gray-500"
    return (
      <div
        className="bg-white rounded-xl border border-gray-200 shadow-lg hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col cursor-pointer"
        onClick={() => onCardClick(doc)}
      >
        {" "}
        {deadline && (
          <div
            className={`px-4 py-1.5 text-xs font-bold flex items-center gap-2 ${deadlineColorClasses[deadline.color]} rounded-t-xl`}
          >
            {" "}
            <Clock className="w-4 h-4" /> <span>{deadline.text}</span>{" "}
          </div>
        )}{" "}
        <div className="p-6 flex-grow">
          {" "}
          <h3 className="font-bold text-gray-900 mb-2 truncate">{title}</h3>{" "}
          <div
            className="text-sm text-gray-600 space-y-2 prose prose-sm max-w-none"
            dangerouslySetInnerHTML={{ __html: summary }}
          />{" "}
        </div>{" "}
        <div className="p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-xl flex justify-between items-center text-sm text-gray-500">
          {" "}
          <div className="flex items-center gap-2">
            <doc.formatIcon className={`w-5 h-5 ${iconColor}`} />
            <span>{doc.format}</span>
          </div>{" "}
          <span className="font-semibold text-blue-600 hover:underline">View Details</span>{" "}
        </div>{" "}
      </div>
    )
  }

  const DocumentsPage = ({ documents, user, onUploadClick, onCardClick, language, setLanguage }) => {
    const defaultFilter = useMemo(
      () => (user.id === "safety" ? "Safety" : user.id === "finance" ? "Finance" : "All"),
      [user],
    )
    const [activeFilter, setActiveFilter] = useState(defaultFilter)
    useEffect(() => setActiveFilter(defaultFilter), [defaultFilter])
    const filterChips = ["All", "Action Required", "Safety", "Finance", "Maintenance", "Urgent"]
    const filteredDocuments = useMemo(
      () =>
        documents.filter(
          (doc) =>
            activeFilter === "All" ||
            (activeFilter === "Action Required" ? doc.actionRequired : doc.tags.includes(activeFilter)),
        ),
      [documents, activeFilter],
    )
    const LanguageButton = ({ lang, label }) => (
      <button
        onClick={() => setLanguage(lang)}
        className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors ${language === lang ? "bg-[#138808] text-white shadow-lg" : "bg-white text-gray-700 hover:bg-gray-100"}`}
      >
        {label}
      </button>
    )
    return (
      <div className="p-8">
        {" "}
        <header className="bg-white/80 backdrop-blur-md z-10 py-4 mb-6 sticky top-0 rounded-b-2xl shadow-lg border-b border-gray-100">
          {" "}
          <div className="flex justify-between items-center">
            {" "}
            <div>
              {" "}
              <h1 className="text-3xl font-bold text-gray-900">Documents</h1>{" "}
              <p className="mt-1 text-gray-600">
                Filtered for <span className="font-semibold">{activeFilter}</span>. Found {filteredDocuments.length}{" "}
                documents.
              </p>{" "}
            </div>{" "}
            <div className="flex items-center gap-4">
              {" "}
              <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100">
                {" "}
                <Globe className="w-4 h-4 text-gray-500 mx-1" /> <LanguageButton lang="original" label="Original" />{" "}
                <LanguageButton lang="english" label="English" /> <LanguageButton lang="malayalam" label="മലയാളം" />{" "}
              </div>{" "}
              <button
                onClick={onUploadClick}
                className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-400 text-white font-semibold py-2.5 px-4 rounded-lg shadow-lg hover:from-orange-600 hover:to-orange-500 transition-colors"
              >
                <PlusCircle className="w-5 h-5" />
                New Upload
              </button>{" "}
            </div>{" "}
          </div>{" "}
          <div className="mt-6 flex gap-2 flex-wrap">
            {filterChips.map((chip) => (
              <button
                key={chip}
                onClick={() => setActiveFilter(chip)}
                className={`px-4 py-1.5 text-sm font-semibold rounded-full border transition-colors ${activeFilter === chip ? "bg-orange-500 text-white border-orange-500 shadow-md" : "bg-gray-100 text-gray-700 hover:bg-gray-200"}`}
              >
                {chip}
              </button>
            ))}
          </div>{" "}
        </header>{" "}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredDocuments.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} language={language} onCardClick={onCardClick} />
          ))}
        </div>{" "}
      </div>
    )
  }
  const DashboardPage = ({ documents, user, onDocSelect }) => {
    const stats = useMemo(() => {
      const urgentCount = documents.filter((d) => d.tags.includes("Urgent")).length
      const safetyCount = documents.filter((d) => d.tags.includes("Safety")).length
      const financeCount = documents.filter((d) => d.tags.includes("Finance")).length
      const actionRequiredCount = documents.filter((d) => d.actionRequired).length
      switch (user.id) {
        case "safety":
          return [
            {
              title: "Safety Documents",
              value: safetyCount,
              icon: <Shield className="w-6 h-6 text-green-600" />,
              color: "bg-green-100",
            },
            {
              title: "Urgent Safety Alerts",
              value: documents.filter((d) => d.tags.includes("Safety") && d.tags.includes("Urgent")).length,
              icon: <AlertTriangle className="w-6 h-6 text-orange-500" />,
              color: "bg-orange-100",
            },
            {
              title: "Compliance Deadlines",
              value: documents.filter((d) => d.tags.includes("Safety") && d.deadline).length,
              icon: <Clock className="w-6 h-6 text-blue-600" />,
              color: "bg-blue-100",
            },
          ]
        case "finance":
          return [
            {
              title: "Total Invoices",
              value: documents.filter((d) => d.tags.includes("Invoice")).length,
              icon: <DollarSign className="w-6 h-6 text-green-600" />,
              color: "bg-green-100",
            },
            {
              title: "Action Required",
              value: documents.filter((d) => d.tags.includes("Finance") && d.actionRequired).length,
              icon: <AlertTriangle className="w-6 h-6 text-orange-500" />,
              color: "bg-orange-100",
            },
            {
              title: "Vendor Documents",
              value: documents.filter((d) => d.tags.includes("Vendor")).length,
              icon: <FileText className="w-6 h-6 text-blue-600" />,
              color: "bg-blue-100",
            },
          ]
        default:
          return [
            {
              title: "Total Docs Processed",
              value: documents.length,
              icon: <FileText className="w-6 h-6 text-blue-600" />,
              color: "bg-blue-100",
            },
            {
              title: "Items Awaiting Action",
              value: actionRequiredCount,
              icon: <BarChart2 className="w-6 h-6 text-green-600" />,
              color: "bg-green-100",
            },
            {
              title: "Urgent Alerts",
              value: urgentCount,
              icon: <AlertTriangle className="w-6 h-6 text-orange-500" />,
              color: "bg-orange-100",
            },
          ]
      }
    }, [documents, user.id])
    const urgentDocs = documents.filter((d) => d.tags.includes("Urgent")).slice(0, 5)
    const recentActivity = documents.slice(0, 5)
    return (
      <div className="p-8 space-y-8">
        {" "}
        <header>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="mt-1 text-gray-600">
            High-level overview for the <span className="font-semibold">{user.name}</span>.
          </p>{" "}
        </header>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {" "}
              {stats.map((stat) => (
                <StatCard key={stat.title} {...stat} />
              ))}{" "}
            </section>
            <section className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Recent Activity</h2>{" "}
              <ul className="divide-y divide-gray-200">
                {" "}
                {recentActivity.map((doc) => (
                  <li key={doc.id} className="py-4 flex items-center justify-between">
                    {" "}
                    <div className="flex items-center gap-4">
                      {" "}
                      <Paperclip className="w-6 h-6 text-gray-400" />{" "}
                      <div>
                        {" "}
                        <p className="font-semibold text-gray-800">{doc.title}</p>{" "}
                        <p className="text-sm text-gray-500">Uploaded {new Date(doc.date).toLocaleString()}</p>{" "}
                      </div>{" "}
                    </div>{" "}
                    <div className="flex-shrink-0">
                      {" "}
                      {doc.actionRequired && (
                        <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2.5 py-1 rounded-full">
                          Action Required
                        </span>
                      )}{" "}
                    </div>{" "}
                  </li>
                ))}{" "}
              </ul>
            </section>
          </div>
          <div className="lg:col-span-1 space-y-6">
            <section className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
              <div className="flex items-center gap-2 mb-4 text-orange-600">
                <AlertTriangle className="w-6 h-6" /> <h2 className="text-xl font-bold">Urgent Alerts</h2>
              </div>{" "}
              <ul className="space-y-4">
                {" "}
                {urgentDocs.length > 0 ? (
                  urgentDocs.map((doc) => (
                    <li key={doc.id} className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                      {" "}
                      <p className="font-medium text-sm text-gray-800">{doc.title}</p>{" "}
                      <p className="text-xs text-gray-600 mt-1">{new Date(doc.date).toLocaleDateString()}</p>{" "}
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-gray-500">No urgent alerts at this time.</li>
                )}{" "}
              </ul>
            </section>
          </div>
        </div>
      </div>
    )
  }

  const StatCard = ({ title, value, icon, color }) => (
    <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-200 flex items-center gap-4 transition-all duration-300 transform hover:scale-105">
      <div className={`w-14 h-14 rounded-full flex items-center justify-center ${color} bg-opacity-70 shadow-inner`}>
        {icon}
      </div>
      <div>
        <p className="text-sm font-medium text-gray-500">{title}</p>
        <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
      </div>
    </div>
  )

  const ReportsPage = ({ documents }) => {
    const categoryCounts = useMemo(() => {
      const counts = {}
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
        {" "}
        <header>
          {" "}
          <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>{" "}
          <p className="mt-1 text-gray-600">Visual overview of document categories.</p>{" "}
        </header>{" "}
        <div className="mt-8 bg-white p-6 rounded-lg shadow-sm border">
          {" "}
          <h2 className="text-xl font-bold text-gray-800 mb-6">Document Volume by Category</h2>{" "}
          <div className="space-y-4">
            {" "}
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div key={category} className="flex items-center gap-4">
                {" "}
                <span className="w-32 text-right font-medium text-gray-700">{category}</span>{" "}
                <div className="flex-1 bg-gray-200 rounded-full h-6">
                  {" "}
                  <div
                    className="bg-gradient-to-r from-blue-500 to-cyan-500 h-6 rounded-full flex items-center justify-end pr-2 text-white text-sm font-bold"
                    style={{ width: `${(count / maxCount) * 100}%` }}
                  >
                    {" "}
                    {count}{" "}
                  </div>{" "}
                </div>{" "}
              </div>
            ))}{" "}
          </div>{" "}
        </div>{" "}
      </div>
    )
  }
  const FileUpload = ({ onFileSelect, onUpload, isProcessing, selectedFile }) => {
    const [isDragging, setIsDragging] = useState(false)
    const handleDrag = useCallback((e) => {
      e.preventDefault()
      e.stopPropagation()
    }, [])
    const handleDragIn = useCallback((e) => {
      e.preventDefault()
      e.stopPropagation()
      if (e.dataTransfer.items && e.dataTransfer.items.length > 0) setIsDragging(true)
    }, [])
    const handleDragOut = useCallback((e) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
    }, [])
    const handleDrop = useCallback(
      (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
          onFileSelect(e.dataTransfer.files[0])
          e.dataTransfer.clearData()
        }
      },
      [onFileSelect],
    )
    const handleFileChange = (e) => {
      if (e.target.files && e.target.files.length > 0) onFileSelect(e.target.files[0])
    }
    return (
      <div className="w-full">
        {" "}
        <label
          htmlFor="file-upload"
          onDragEnter={handleDragIn}
          onDragLeave={handleDragOut}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${isDragging ? "border-[#138808] bg-green-50" : "border-gray-300 bg-white hover:bg-gray-100"}`}
        >
          {" "}
          <div className="flex flex-col items-center justify-center pt-5 pb-6">
            {" "}
            <UploadCloud className="w-12 h-12 mb-4 text-[#FF9933]" />{" "}
            <p className="mb-2 text-sm text-gray-500">
              <span className="font-semibold text-[#003B70]">Click to upload</span> or drag and drop
            </p>{" "}
            <p className="text-xs text-gray-400">PDF, JPG, PNG, or TXT</p>{" "}
          </div>{" "}
          <input
            id="file-upload"
            type="file"
            className="hidden"
            onChange={handleFileChange}
            accept=".pdf,.jpg,.jpeg,.png,.txt"
          />{" "}
        </label>{" "}
        {selectedFile && (
          <div className="mt-4 p-4 bg-gray-100 rounded-lg flex items-center justify-between">
            {" "}
            <div className="flex items-center gap-3">
              <FileText className="w-5 h-5 text-gray-600" />
              <span className="text-sm font-medium text-gray-800">{selectedFile.name}</span>
            </div>{" "}
            <button onClick={() => onFileSelect(null)} disabled={isProcessing}>
              <X className="w-5 h-5 text-gray-500 hover:text-red-600" />
            </button>{" "}
          </div>
        )}{" "}
        <button
          onClick={onUpload}
          disabled={!selectedFile || isProcessing}
          className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#138808] to-emerald-600 text-white font-semibold py-3 px-4 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:from-green-700 hover:to-emerald-700 transition-colors shadow-lg"
        >
          {" "}
          {isProcessing ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Processing...
            </>
          ) : (
            "Process Document"
          )}{" "}
        </button>{" "}
      </div>
    )
  }
  const Modal = ({ open, onClose, children }) => {
    if (!open) return null
    return (
      <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4" onClick={onClose}>
        {" "}
        <div
          className="bg-white rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {" "}
          {children}{" "}
        </div>{" "}
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50 font-sans">
      <Sidebar currentPage={currentPage} setCurrentPage={setCurrentPage} user={user} onLogout={onLogout} />
      <main className="flex-1 overflow-y-auto">
        {currentPage === "dashboard" && <DashboardPage documents={documents} user={user} />}
        {currentPage === "documents" && (
          <DocumentsPage
            documents={documents}
            user={user}
            onUploadClick={() => setIsUploadDialogOpen(true)}
            onCardClick={handleDocSelect}
            language={language}
            setLanguage={setLanguage}
          />
        )}
        {currentPage === "reports" && <ReportsPage documents={documents} />}
      </main>
      <Modal open={isUploadDialogOpen} onClose={handleCloseDialog}>
        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Upload Document</h2>
          <button onClick={handleCloseDialog} className="text-gray-400 hover:text-gray-700 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8">
          <FileUpload
            onFileSelect={setSelectedFile}
            onUpload={handleUpload}
            isProcessing={isProcessing}
            selectedFile={selectedFile}
          />
        </div>
      </Modal>
      <Modal open={!!selectedDoc} onClose={handleCloseDocDetail}>
        <div className="p-8 border-b border-gray-100 flex justify-between items-center">
          <h2 className="text-2xl font-bold">{selectedDoc?.title}</h2>
          <button onClick={handleCloseDocDetail} className="text-gray-400 hover:text-gray-700 transition-colors">
            <X className="w-6 h-6" />
          </button>
        </div>
        <div className="p-8 overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Extracted Summary</h3>
                <div
                  className="text-sm text-gray-600 space-y-2"
                  dangerouslySetInnerHTML={{
                    __html:
                      language === "malayalam"
                        ? selectedDoc?.summary_ml || selectedDoc?.summary
                        : selectedDoc?.summary_en || selectedDoc?.summary,
                  }}
                />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Extracted Entities</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  {selectedDoc?.entities &&
                    Object.entries(selectedDoc.entities).map(([key, value]) => (
                      <div key={key} className="flex flex-col">
                        <span className="font-medium text-gray-500">{key}</span>
                        <span>{value}</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
            <div className="md:col-span-1 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Document Info</h3>
                <div className="text-sm space-y-2">
                  <p>
                    <strong className="text-gray-600">Format:</strong> {selectedDoc?.format}
                  </p>
                  <p>
                    <strong className="text-gray-600">Uploaded:</strong> {new Date(selectedDoc?.date).toLocaleString()}
                  </p>
                  {selectedDoc?.actionRequired && (
                    <p className="font-bold text-orange-600 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Action Required
                    </p>
                  )}
                </div>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {selectedDoc?.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 text-xs font-semibold rounded-full bg-gray-200 text-gray-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default function App() {
  const [loggedInUser, setLoggedInUser] = useState(null)
  const [cryptoReady, setCryptoReady] = useState(false)

  useEffect(() => {
    // Load crypto-js for password hashing
    const script = document.createElement("script")
    script.src = "https://cdnjs.cloudflare.com/ajax/libs/crypto-js/4.1.1/crypto-js.min.js"
    script.async = true
    script.onload = () => {
      // Pre-hash the passwords once the library is loaded
      USER_CREDENTIALS.executive.hashedPassword = CryptoJS.SHA256(
        "Exec2025!@" + USER_CREDENTIALS.executive.salt,
      ).toString()
      USER_CREDENTIALS.safety.hashedPassword = CryptoJS.SHA256("Safety2025!@" + USER_CREDENTIALS.safety.salt).toString()
      USER_CREDENTIALS.finance.hashedPassword = CryptoJS.SHA256(
        "Finance2025!@" + USER_CREDENTIALS.finance.salt,
      ).toString()
      setCryptoReady(true)
    }
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [])

  const handleLogin = (userProfile) => setLoggedInUser(userProfile)
  const handleLogout = () => setLoggedInUser(null)

  if (!loggedInUser) {
    return <LoginScreen onLogin={handleLogin} cryptoReady={cryptoReady} />
  }

  return <MainApplication user={loggedInUser} onLogout={handleLogout} />
}
