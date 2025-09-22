"use client"

import { CheckCircle } from "lucide-react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"

interface DocumentModalProps {
  open: boolean
  onClose: () => void
  document: any
  language: string
}

export function DocumentModal({ open, onClose, document, language }: DocumentModalProps) {
  if (!document) return null

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{document.title}</DialogTitle>
        </DialogHeader>

        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Extracted Summary</h3>
                <div
                  className="text-sm text-gray-600 space-y-2"
                  dangerouslySetInnerHTML={{
                    __html:
                      language === "malayalam"
                        ? document.summary_ml || document.summary
                        : document.summary_en || document.summary,
                  }}
                />
              </div>

              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3 border-b pb-2">Extracted Entities</h3>
                <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
                  {document.entities &&
                    Object.entries(document.entities).map(([key, value]) => (
                      <div key={key} className="flex flex-col">
                        <span className="font-medium text-gray-500">{key}</span>
                        <span>{value as string}</span>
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
                    <strong className="text-gray-600">Format:</strong> {document.format}
                  </p>
                  <p>
                    <strong className="text-gray-600">Uploaded:</strong> {new Date(document.date).toLocaleString()}
                  </p>
                  {document.actionRequired && (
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
                  {document.tags.map((tag: string) => (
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
      </DialogContent>
    </Dialog>
  )
}
