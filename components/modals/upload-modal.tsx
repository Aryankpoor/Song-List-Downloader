"use client"

import type React from "react"

import { useState, useCallback } from "react"
import { UploadCloud, FileText, X, Loader2 } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"

interface UploadModalProps {
  open: boolean
  onClose: () => void
  onFileSelect: (file: File | null) => void
  onUpload: () => void
  isProcessing: boolean
  selectedFile: File | null
}

export function UploadModal({ open, onClose, onFileSelect, onUpload, isProcessing, selectedFile }: UploadModalProps) {
  const [isDragging, setIsDragging] = useState(false)

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
  }, [])

  const handleDragIn = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.dataTransfer.items && e.dataTransfer.items.length > 0) {
      setIsDragging(true)
    }
  }, [])

  const handleDragOut = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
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

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      onFileSelect(e.target.files[0])
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">Upload Document</DialogTitle>
        </DialogHeader>

        <div className="p-6">
          <div className="w-full">
            <label
              htmlFor="file-upload"
              onDragEnter={handleDragIn}
              onDragLeave={handleDragOut}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              className={`flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-xl cursor-pointer transition-colors ${
                isDragging ? "border-[#138808] bg-green-50" : "border-gray-300 bg-white hover:bg-gray-100"
              }`}
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadCloud className="w-12 h-12 mb-4 text-[#FF9933]" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold text-[#003B70]">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-400">PDF, JPG, PNG, or TXT</p>
              </div>
              <input
                id="file-upload"
                type="file"
                className="hidden"
                onChange={handleFileChange}
                accept=".pdf,.jpg,.jpeg,.png,.txt"
              />
            </label>

            {selectedFile && (
              <div className="mt-4 p-4 bg-gray-100 rounded-lg flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <FileText className="w-5 h-5 text-gray-600" />
                  <span className="text-sm font-medium text-gray-800">{selectedFile.name}</span>
                </div>
                <Button variant="ghost" size="sm" onClick={() => onFileSelect(null)} disabled={isProcessing}>
                  <X className="w-5 h-5 text-gray-500 hover:text-red-600" />
                </Button>
              </div>
            )}

            <Button
              onClick={onUpload}
              disabled={!selectedFile || isProcessing}
              className="mt-6 w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#138808] to-emerald-600 hover:from-green-700 hover:to-emerald-700 disabled:opacity-50"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Processing...
                </>
              ) : (
                "Process Document"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
