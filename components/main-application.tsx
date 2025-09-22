"use client"

import { useState } from "react"
import { Sidebar } from "@/components/layout/sidebar"
import { DashboardPage } from "@/components/pages/dashboard-page"
import { DocumentsPage } from "@/components/pages/documents-page"
import { ReportsPage } from "@/components/pages/reports-page"
import { UploadModal } from "@/components/modals/upload-modal"
import { DocumentModal } from "@/components/modals/document-modal"
import { BILINGUAL_DOCUMENTS, fakeAIProcessor } from "@/lib/document-data"

interface MainApplicationProps {
  user: any
  onLogout: () => void
}

export function MainApplication({ user, onLogout }: MainApplicationProps) {
  const [currentPage, setCurrentPage] = useState("dashboard")
  const [documents, setDocuments] = useState(BILINGUAL_DOCUMENTS)
  const [language, setLanguage] = useState("original")
  const [isUploadDialogOpen, setIsUploadDialogOpen] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedDoc, setSelectedDoc] = useState<any>(null)

  const handleUpload = async () => {
    if (!selectedFile) return
    setIsProcessing(true)
    const newDocument = await fakeAIProcessor(selectedFile)
    setDocuments((prevDocs) => [newDocument as any, ...prevDocs])
    setIsProcessing(false)
    setIsUploadDialogOpen(false)
    setSelectedFile(null)
    setCurrentPage("documents")
  }

  const handleDocSelect = (doc: any) => setSelectedDoc(doc)
  const handleCloseDocDetail = () => setSelectedDoc(null)
  const handleCloseDialog = () => {
    if (!isProcessing) {
      setIsUploadDialogOpen(false)
      setSelectedFile(null)
    }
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

      <UploadModal
        open={isUploadDialogOpen}
        onClose={handleCloseDialog}
        onFileSelect={setSelectedFile}
        onUpload={handleUpload}
        isProcessing={isProcessing}
        selectedFile={selectedFile}
      />

      <DocumentModal open={!!selectedDoc} onClose={handleCloseDocDetail} document={selectedDoc} language={language} />
    </div>
  )
}
