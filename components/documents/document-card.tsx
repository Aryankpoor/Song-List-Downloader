"use client"

import { Clock } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { getDeadlineStatus } from "@/lib/utils"

interface DocumentCardProps {
  doc: any
  language: string
  onCardClick: (doc: any) => void
}

export function DocumentCard({ doc, language, onCardClick }: DocumentCardProps) {
  const deadline = getDeadlineStatus(doc.deadline)
  const deadlineColorClasses = {
    red: "bg-red-500 text-white",
    orange: "bg-orange-400 text-white",
    gray: "bg-gray-300 text-gray-800",
  }

  const getDisplayContent = () => {
    if (language === "original") {
      return { title: doc.title, summary: doc.summary }
    }
    if (language === "english") {
      return {
        title: doc.title_en || doc.title,
        summary: doc.summary_en || doc.summary,
      }
    }
    if (language === "malayalam") {
      return {
        title: doc.title_ml || doc.title,
        summary: doc.summary_ml || doc.summary,
      }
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
    <Card
      className="cursor-pointer hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 flex flex-col"
      onClick={() => onCardClick(doc)}
    >
      {deadline && (
        <div
          className={`px-4 py-1.5 text-xs font-bold flex items-center gap-2 ${deadlineColorClasses[deadline.color as keyof typeof deadlineColorClasses]} rounded-t-xl`}
        >
          <Clock className="w-4 h-4" />
          <span>{deadline.text}</span>
        </div>
      )}

      <CardContent className="p-6 flex-grow">
        <h3 className="font-bold text-gray-900 mb-2 truncate">{title}</h3>
        <div
          className="text-sm text-gray-600 space-y-2 prose prose-sm max-w-none"
          dangerouslySetInnerHTML={{ __html: summary }}
        />
      </CardContent>

      <div className="p-6 border-t border-gray-100 bg-gray-50/50 rounded-b-xl flex justify-between items-center text-sm text-gray-500">
        <div className="flex items-center gap-2">
          <doc.formatIcon className={`w-5 h-5 ${iconColor}`} />
          <span>{doc.format}</span>
        </div>
        <span className="font-semibold text-blue-600 hover:underline">View Details</span>
      </div>
    </Card>
  )
}
