"use client"

import { useState, useEffect, useMemo } from "react"
import { PlusCircle, Globe } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DocumentCard } from "@/components/documents/document-card"

interface DocumentsPageProps {
  documents: any[]
  user: any
  onUploadClick: () => void
  onCardClick: (doc: any) => void
  language: string
  setLanguage: (lang: string) => void
}

export function DocumentsPage({
  documents,
  user,
  onUploadClick,
  onCardClick,
  language,
  setLanguage,
}: DocumentsPageProps) {
  const defaultFilter = useMemo(() => {
    if (user.id === "safety") return "Safety"
    if (user.id === "finance") return "Finance"
    return "All"
  }, [user])

  const [activeFilter, setActiveFilter] = useState(defaultFilter)

  useEffect(() => {
    setActiveFilter(defaultFilter)
  }, [defaultFilter])

  const filterChips = ["All", "Action Required", "Safety", "Finance", "Maintenance", "Urgent"]

  const filteredDocuments = useMemo(() => {
    return documents.filter((doc) => {
      if (activeFilter === "All") return true
      if (activeFilter === "Action Required") return doc.actionRequired
      return doc.tags.includes(activeFilter)
    })
  }, [documents, activeFilter])

  const LanguageButton = ({ lang, label }: { lang: string; label: string }) => (
    <Button
      variant={language === lang ? "default" : "outline"}
      size="sm"
      onClick={() => setLanguage(lang)}
      className={`px-3 py-1 text-xs font-semibold ${
        language === lang
          ? "bg-[#138808] text-white shadow-lg hover:bg-[#138808]/90"
          : "bg-white text-gray-700 hover:bg-gray-100"
      }`}
    >
      {label}
    </Button>
  )

  return (
    <div className="p-8">
      <header className="bg-white/80 backdrop-blur-md z-10 py-4 mb-6 sticky top-0 rounded-b-2xl shadow-lg border-b border-gray-100">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
            <p className="mt-1 text-gray-600">
              Filtered for <span className="font-semibold">{activeFilter}</span>. Found {filteredDocuments.length}{" "}
              documents.
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1 p-1 rounded-lg bg-gray-100">
              <Globe className="w-4 h-4 text-gray-500 mx-1" />
              <LanguageButton lang="original" label="Original" />
              <LanguageButton lang="english" label="English" />
              <LanguageButton lang="malayalam" label="മലയാളം" />
            </div>
            <Button
              onClick={onUploadClick}
              className="flex items-center gap-2 bg-gradient-to-r from-orange-500 to-orange-400 hover:from-orange-600 hover:to-orange-500"
            >
              <PlusCircle className="w-5 h-5" />
              New Upload
            </Button>
          </div>
        </div>

        <div className="mt-6 flex gap-2 flex-wrap">
          {filterChips.map((chip) => (
            <Button
              key={chip}
              variant={activeFilter === chip ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveFilter(chip)}
              className={`px-4 py-1.5 text-sm font-semibold rounded-full border transition-colors ${
                activeFilter === chip
                  ? "bg-orange-500 text-white border-orange-500 shadow-md hover:bg-orange-600"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {chip}
            </Button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredDocuments.map((doc) => (
          <DocumentCard key={doc.id} doc={doc} language={language} onCardClick={onCardClick} />
        ))}
      </div>
    </div>
  )
}
