"use client"

import type React from "react"

import { useMemo } from "react"
import { Shield, AlertTriangle, Clock, DollarSign, FileText, BarChart2, Paperclip } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

interface DashboardPageProps {
  documents: any[]
  user: any
}

export function DashboardPage({ documents, user }: DashboardPageProps) {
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
      <header>
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="mt-1 text-gray-600">
          High-level overview for the <span className="font-semibold">{user.name}</span>.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {stats.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </section>

          <Card>
            <CardHeader>
              <CardTitle className="text-xl font-bold text-gray-900">Recent Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="divide-y divide-gray-200">
                {recentActivity.map((doc) => (
                  <li key={doc.id} className="py-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Paperclip className="w-6 h-6 text-gray-400" />
                      <div>
                        <p className="font-semibold text-gray-800">{doc.title}</p>
                        <p className="text-sm text-gray-500">Uploaded {new Date(doc.date).toLocaleString()}</p>
                      </div>
                    </div>
                    <div className="flex-shrink-0">
                      {doc.actionRequired && (
                        <span className="text-xs font-medium text-orange-600 bg-orange-100 px-2.5 py-1 rounded-full">
                          Action Required
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2 text-orange-600">
                <AlertTriangle className="w-6 h-6" />
                <CardTitle className="text-xl font-bold">Urgent Alerts</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <ul className="space-y-4">
                {urgentDocs.length > 0 ? (
                  urgentDocs.map((doc) => (
                    <li key={doc.id} className="p-4 bg-orange-50 rounded-lg border-l-4 border-orange-500">
                      <p className="font-medium text-sm text-gray-800">{doc.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{new Date(doc.date).toLocaleDateString()}</p>
                    </li>
                  ))
                ) : (
                  <li className="text-sm text-gray-500">No urgent alerts at this time.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}

interface StatCardProps {
  title: string
  value: number
  icon: React.ReactNode
  color: string
}

function StatCard({ title, value, icon, color }: StatCardProps) {
  return (
    <Card className="transition-all duration-300 transform hover:scale-105">
      <CardContent className="p-6 flex items-center gap-4">
        <div className={`w-14 h-14 rounded-full flex items-center justify-center ${color} bg-opacity-70 shadow-inner`}>
          {icon}
        </div>
        <div>
          <p className="text-sm font-medium text-gray-500">{title}</p>
          <p className="text-3xl font-bold text-gray-800 mt-1">{value}</p>
        </div>
      </CardContent>
    </Card>
  )
}
