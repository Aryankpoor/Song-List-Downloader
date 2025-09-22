"use client"

import { useMemo } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface ReportsPageProps {
  documents: any[]
}

export function ReportsPage({ documents }: ReportsPageProps) {
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    documents.forEach((doc) => {
      doc.tags.forEach((tag: string) => {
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
        <h1 className="text-3xl font-bold text-gray-900">Analytics & Reports</h1>
        <p className="mt-1 text-gray-600">Visual overview of document categories.</p>
      </header>

      <Card className="mt-8">
        <CardHeader>
          <CardTitle className="text-xl font-bold text-gray-800">Document Volume by Category</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Object.entries(categoryCounts).map(([category, count]) => (
              <div key={category} className="flex items-center gap-4">
                <span className="w-32 text-right font-medium text-gray-700">{category}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-6">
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
    </div>
  )
}
